import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { CACHE_TAG_CONTOS } from '@/lib/casos-esquecidos'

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
  return NextResponse.json({ ok: true, revalidado: [CACHE_TAG_CONTOS, '/blog'] })
}
