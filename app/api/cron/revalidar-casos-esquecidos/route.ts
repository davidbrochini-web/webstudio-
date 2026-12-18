import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { CACHE_TAG_CONTOS, SITE_URL_BASE, getSiteId } from '@/lib/casos-esquecidos'
import { createPublicClient } from '@/lib/supabase/public'
import { avisarIndexNow } from '@/lib/indexnow'

export const dynamic = 'force-dynamic'

/**
 * Invalida o cache público do Casos Esquecidos (contos, documentários,
 * agendados) e do blog da Omnidesign. Chamada pelo pg_cron de hora em hora, mas o próprio job SQL
 * só faz a chamada quando houve mudança na última hora (conto/documentário
 * editado ou com data_publicacao recém-atingida) — nas horas sem mudança,
 * custo zero na Vercel. Migration 0078.
 */
function autenticado(req: NextRequest): boolean {
  const auth = req.headers.get('authorization')
  return !!process.env.CRON_LEMBRETES_SECRET && auth === `Bearer ${process.env.CRON_LEMBRETES_SECRET}`
}

export async function POST(req: NextRequest) {
  if (!autenticado(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  revalidateTag(CACHE_TAG_CONTOS, { expire: 0 })
  revalidatePath('/projetos-especiais/casos-esquecidos', 'layout')
  // Blog da Omnidesign: mesmo esquema (ISR 8h + post agendado/editado
  // entra pela próxima execução horária). Custo de invalidar sem mudança
  // é só uma regeneração, e o job SQL já filtra as horas sem mudança.
  revalidatePath('/blog', 'layout')
  const indexnow = await avisarBuscadores()
  return NextResponse.json({ ok: true, revalidado: [CACHE_TAG_CONTOS, '/blog'], indexnow })
}

/**
 * IndexNow (18/12): avisa o Bing das páginas do Casos Esquecidos que mudaram
 * ou entraram no ar na última hora — a mesma janela de 61 min do job SQL que
 * chama esta rota. Vão junto a home e as duas listas, que mudam sempre que
 * entra um conto ou caso novo. Lê com a chave anon: a RLS já esconde o que
 * ainda não foi publicado. Falha aqui não derruba a revalidação.
 */
async function avisarBuscadores() {
  try {
    const supabase = createPublicClient()
    const siteId = await getSiteId()
    const desde = new Date(Date.now() - 61 * 60 * 1000).toISOString()
    const agora = new Date().toISOString()
    const filtro = `updated_at.gt.${desde},and(data_publicacao.gte.${desde},data_publicacao.lte.${agora})`
    const [contos, docs, lendas] = await Promise.all([
      supabase.from('contos').select('slug').eq('site_id', siteId).eq('publicado', true).or(filtro),
      supabase.from('documentarios').select('slug').eq('site_id', siteId).eq('publicado', true).or(filtro),
      supabase.from('lendas').select('slug').eq('site_id', siteId).eq('publicado', true).or(filtro),
    ])
    const urls = [
      ...(contos.data || []).map(c => `${SITE_URL_BASE}/contos/${c.slug}`),
      ...(docs.data || []).map(d => `${SITE_URL_BASE}/arquivos/${d.slug}`),
      ...(lendas.data || []).map(l => `${SITE_URL_BASE}/lendas/${l.slug}`),
    ]
    if (urls.length === 0) return { ok: true, enviadas: 0 }
    urls.push(`${SITE_URL_BASE}/`, `${SITE_URL_BASE}/contos`, `${SITE_URL_BASE}/arquivos`)
    if ((lendas.data || []).length > 0) urls.push(`${SITE_URL_BASE}/lendas`)
    return await avisarIndexNow(new URL(SITE_URL_BASE).host, urls)
  } catch (e) {
    return { ok: false, erro: e instanceof Error ? e.message : String(e), enviadas: 0 }
  }
}
