import { createPublicClient } from '@/lib/supabase/public'
import { unstable_cache } from 'next/cache'
import { CACHE_TAG_CONTOS } from '@/lib/casos-esquecidos'

/**
 * Páginas de lenda do Casos Esquecidos (/lendas/[slug]) — referência sobre
 * a creepypasta/lenda urbana que inspirou um conto do arquivo. Tabela
 * `lendas` (migration 0083). O nome da lenda aparece só aqui: o texto dos
 * contos continua sem citá-lo (regra editorial). Visibilidade pública por
 * RLS (publicado = true AND data_publicacao <= now()), igual aos contos.
 */
export interface Lenda {
  id: number
  site_id: string
  nome: string
  slug: string
  titulo: string
  resumo: string
  texto_html: string
  conto_id: number | null
  imagem_url: string | null
  imagem_alt: string | null
  palavras_chave: string[]
  publicado: boolean
  data_publicacao: string
  created_at: string
  updated_at: string
}

export const getAllLendas = unstable_cache(
  async (siteId: string): Promise<Lenda[]> => {
    const supabase = createPublicClient()
    const { data, error } = await supabase
      .from('lendas')
      .select('*')
      .eq('site_id', siteId)
      .eq('publicado', true)
      .order('nome', { ascending: true })
    if (error) throw error
    return data || []
  },
  ['casos-esquecidos-get-all-lendas'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export const getLendaBySlug = unstable_cache(
  async (siteId: string, slug: string): Promise<Lenda | null> => {
    const supabase = createPublicClient()
    const { data, error } = await supabase
      .from('lendas')
      .select('*')
      .eq('site_id', siteId)
      .eq('slug', slug)
      .eq('publicado', true)
      .maybeSingle()
    if (error) return null
    return data
  },
  ['casos-esquecidos-get-lenda-by-slug'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)
