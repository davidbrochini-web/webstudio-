import { unstable_cache } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'
import { CACHE_TAG_CONTOS, SITE_URL_BASE } from '@/lib/casos-esquecidos'

/**
 * Casos Esquecidos em inglês (/en). Traduções ficam em `contos_traducoes`
 * presas ao conto original (migration 0082): número, temas e imagem vêm
 * do original. Só aparece o que está publicado E revisado (constraint no
 * banco). Mesma tag de cache dos contos — o cron horário de revalidação
 * já olha esta tabela.
 */
export const EN_BASE = '/en'
export const EN_URL = `${SITE_URL_BASE}${EN_BASE}`

// Link de apoio (PayPal.Me): vem de sites.textos_customizados.paypal_url,
// editável sem deploy. Sem link configurado, a seção de apoio não aparece.
export interface Story {
  id: number
  conto_id: number
  titulo: string
  slug: string
  resumo: string
  texto_html: string
  tempo_leitura: string | null
  data_publicacao: string
  updated_at: string
  conto: { numero: number; slug: string; imagem_url: string | null; temas: string[] }
}

const COLS = 'id, conto_id, titulo, slug, resumo, texto_html, tempo_leitura, data_publicacao, updated_at, conto:contos!inner(numero, slug, imagem_url, temas)'

export const getAllStories = unstable_cache(
  async (siteId: string): Promise<Story[]> => {
    const supabase = await createPublicClient()
    const { data, error } = await supabase
      .from('contos_traducoes')
      .select(COLS)
      .eq('site_id', siteId)
      .eq('idioma', 'en')
      .eq('publicado', true)
      .lte('data_publicacao', new Date().toISOString())
      .order('data_publicacao', { ascending: false })
    if (error) return []
    return (data as unknown as Story[]) || []
  },
  ['casos-esquecidos-en-all-stories'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export async function getStoryBySlug(siteId: string, slug: string): Promise<Story | null> {
  const all = await getAllStories(siteId)
  return all.find(s => s.slug === slug) ?? null
}

/** Tradução publicada de um conto (pro hreflang e o link "Read in English" na página PT). */
export async function getStoryDoConto(siteId: string, contoId: number): Promise<Story | null> {
  const all = await getAllStories(siteId)
  return all.find(s => s.conto_id === contoId) ?? null
}

export function caseNo(n: number) {
  return `Case No. ${String(n).padStart(3, '0')}`
}

export function storyMeta(resumo: string) {
  const t = resumo.replace(/\s+/g, ' ').trim()
  return t.length <= 158 ? t : t.slice(0, 155).replace(/\s+\S*$/, '') + '…'
}
