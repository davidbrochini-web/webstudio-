import { createPublicClient } from '@/lib/supabase/public'
import { SITE_SLUG, SITE_URL_BASE } from '@/lib/dentista-joao'

// Servido em drjoaovictorpimenta.com.br/robots.txt via rewrite na borda (next.config.ts).
// ISR 24h; o toggle de indexação no painel revalida o layout do site na hora.
export const revalidate = 86400

export async function GET() {
  const supabase = createPublicClient()
  const { data: site } = await supabase
    .from('sites').select('seo_indexavel').eq('slug', SITE_SLUG).is('deleted_at', null).single()
  const indexavel = site?.seo_indexavel ?? false
  const linhas = indexavel
    ? ['User-Agent: *', 'Allow: /', 'Disallow: /app', 'Disallow: /login', 'Disallow: /meus-agendamentos']
    : ['User-Agent: *', 'Disallow: /']
  const txt = [...linhas, '', `Sitemap: ${SITE_URL_BASE}/sitemap.xml`, ''].join('\n')
  return new Response(txt, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=86400' },
  })
}
