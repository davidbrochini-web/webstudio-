import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Roteamento dos domínios dos Projetos Especiais (rewrite pra dentro do
// projeto e 308 do path interno pro domínio canônico) saiu daqui em
// 19/11/2026 e foi pro next.config.ts (rewrites/redirects com `has: host`),
// que a Vercel resolve na borda sem invocar função. Este proxy agora só
// roda nas rotas que exigem sessão — ver `config.matcher` no fim.

export async function proxy(request: NextRequest) {
  // ── Rotas protegidas: só /admin, /app e /primeiro-acesso precisam
  //    de sessão. O matcher já restringe a elas; o teste fica como
  //    segunda barreira caso alguém amplie o matcher no futuro.
  const path = request.nextUrl.pathname
  const isProtected = path.startsWith('/admin') || path.startsWith('/app') || path === '/primeiro-acesso'
  if (!isProtected) {
    return NextResponse.next({ request })
  }

  // ── Auth: protege /app e /admin ──────────────────────────────────
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Sem sessão tentando entrar em área protegida → manda pro login
  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', path)
    return NextResponse.redirect(url)
  }

  // Sessão ativa com must_change_password=true → trava em /primeiro-acesso
  // até trocar a senha (e opcionalmente subir foto). Pedido do David:
  // contas criadas pra outras pessoas da equipe (ex: Eliane) não podem
  // seguir usando a senha provisória que ele definiu na criação.
  if (isProtected && user && path !== '/primeiro-acesso') {
    const { data: profile } = await supabase
      .from('profiles')
      .select('must_change_password')
      .eq('id', user.id)
      .single()

    if (profile?.must_change_password) {
      const url = request.nextUrl.clone()
      url.pathname = '/primeiro-acesso'
      return NextResponse.redirect(url)
    }
  }

  // Com sessão tentando /admin sem ser super-admin → devolve pro /app
  if (path.startsWith('/admin') && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_super_admin')
      .eq('id', user.id)
      .single()

    if (!profile?.is_super_admin) {
      const url = request.nextUrl.clone()
      url.pathname = '/app'
      return NextResponse.redirect(url)
    }
  }

  return response
}

export const config = {
  // Só área logada. Páginas públicas (sites, blog, arquivos) não passam
  // mais pelo proxy: antes ele rodava em toda visita — inclusive nas
  // servidas do cache — e era a maior fonte de invocações (19/11/2026).
  // `:path*` aceita zero segmentos, então /admin e /app entram também.
  matcher: ['/admin/:path*', '/app/:path*', '/primeiro-acesso'],
}
