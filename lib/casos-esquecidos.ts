import { createClient } from '@/lib/supabase/server'
import { createPublicClient } from '@/lib/supabase/public'
import { unstable_cache } from 'next/cache'
import { notFound } from 'next/navigation'
import {
  SITE_SLUG,
  SITE_URL_BASE,
  imagemAbsoluta,
  altDoConto,
  slugify,
  markdownToHtml,
  htmlToText,
  estimarTempoLeitura,
  ogBase,
  metaDescricao,
  dataModificacao,
  type Conto,
} from '@/lib/casos-esquecidos-shared'

/**
 * Projeto Especial #2 (migrado do repo standalone casosesquecidos-web —
 * ver HANDOFF-casosesquecidos-para-webstudio.md). Helper dedicado, mesmo
 * espírito do lib/dentista-joao.ts: NÃO passa pelo pipeline genérico de
 * nicho. Diferença chave em relação ao original: a tabela `contos` agora
 * é multi-tenant (`site_id`), então toda query aqui é isolada por site.
 *
 * Funções puras e tipos (sem dependência de next/headers) ficam em
 * lib/casos-esquecidos-shared.ts, pra poderem ser importadas também por
 * client components (ex: ContoForm) sem quebrar o build.
 */
export { SITE_SLUG, SITE_URL_BASE, imagemAbsoluta, altDoConto, slugify, markdownToHtml, htmlToText, estimarTempoLeitura, ogBase, metaDescricao, dataModificacao }
export type { Conto }

// Path interno onde as páginas realmente moram no Next.js.

// Tag única de cache pra todo o conteúdo público (contos + agendados +
// documentários) deste site. Contos são gravados direto no banco (não há
// action de admin que invalide o cache), então quem invalida esta tag é a
// rota /api/cron/revalidar-casos-esquecidos, chamada de hora em hora pelo
// pg_cron SÓ quando algum conto/documentário foi editado (updated_at) ou
// atingiu data_publicacao na última hora. Fora isso, os caches expiram
// sozinhos em 7 dias (revalidate 604800; era 8h até 19/11) — corte de CPU na Vercel, 03/11 e 19/11/2026. Uma tag só é suficiente aqui: publicação é ~1x/semana via
// admin, não em massa, então invalidar tudo de uma vez é barato e
// simples — não precisa de granularidade por conto/tema.
export const CACHE_TAG_CONTOS = 'casos-esquecidos-contos'

/**
 * Path a usar em TODO link interno do site (nav, footer, cards, etc).
 * Sempre '' desde 26/09/2026: o site só é servido no domínio próprio
 * (casosesquecidos.com.br). Qualquer acesso ao path interno
 * (/projetos-especiais/casos-esquecidos/...) em qualquer host recebe 308
 * pro domínio oficial no proxy.ts — então link sem prefixo é sempre certo.
 *
 * Antes lia headers() pra decidir entre '' e o path interno, e isso
 * tornava TODA página pública do site dinâmica (cache-control: no-store,
 * sem CDN, TTFB 200-540ms, sem back/forward cache). Mantida async pra
 * não mexer nas chamadas existentes.
 */
export async function getBasePath(): Promise<string> {
  return ''
}

export interface SiteEspecial {
  id: string
  tenant_id: string
  business_name: string
  tagline: string | null
  status: 'rascunho' | 'publicado'
  seo_indexavel: boolean
  textos_customizados: Record<string, string>
}

const buscarSiteEspecialSemCache = async (): Promise<SiteEspecial | null> => {
  const supabase = await createPublicClient()
  const { data: site } = await supabase
    .from('sites')
    .select('id, tenant_id, business_name, tagline, status, seo_indexavel, textos_customizados')
    .eq('slug', SITE_SLUG)
    .is('deleted_at', null)
    .single()
  return (site as SiteEspecial) || null
}

// Cache de 1h — antes desta mudança, TODA página do Casos Esquecidos
// disparava essa query (e mais 2-5 outras) do zero a cada request,
// porque getBasePath() chamava headers() e isso forçava a rota
// inteira a renderizar como dynamic (corrigido 26/09/2026 — agora as
// páginas são ISR de verdade), anulando o `revalidate = 3600`
// declarado em cada page.tsx (ISR nunca rodou de verdade nesse
// projeto). unstable_cache cacheia o RESULTADO da query mesmo em rota
// dynamic — é isso que derruba o TTFB (medido em 1,2-3,5s) pra
// ~dezenas de ms no cache-hit. Revalidação: automática em 1h, ou
// imediata via revalidateTag(CACHE_TAG_CONTOS) nas actions do admin.
const getSiteEspecialCached = unstable_cache(
  buscarSiteEspecialSemCache,
  ['casos-esquecidos-site-especial'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export async function getSiteEspecial(): Promise<SiteEspecial> {
  const site = await getSiteEspecialCached()
  if (!site) notFound()
  return site
}

export async function getSiteId(): Promise<string> {
  const site = await getSiteEspecial()
  return site.id
}

export const getAllContos = unstable_cache(
  async (siteId: string): Promise<Conto[]> => {
    const supabase = await createPublicClient()
    const { data, error } = await supabase
      .from('contos')
      .select('*')
      .eq('site_id', siteId)
      .eq('publicado', true)
      .order('numero', { ascending: true })
    if (error) throw error
    return data || []
  },
  ['casos-esquecidos-get-all-contos'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export const getContoBySlug = unstable_cache(
  async (siteId: string, slug: string): Promise<Conto | null> => {
    const supabase = await createPublicClient()
    const { data, error } = await supabase
      .from('contos')
      .select('*')
      .eq('site_id', siteId)
      .eq('slug', slug)
      .eq('publicado', true)
      .single()
    if (error) return null
    return data
  },
  ['casos-esquecidos-get-conto-by-slug'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export const getRecentContos = unstable_cache(
  async (siteId: string, limit = 3): Promise<Conto[]> => {
    const supabase = await createPublicClient()
    const { data, error } = await supabase
      .from('contos')
      .select('*')
      .eq('site_id', siteId)
      .eq('publicado', true)
      .order('numero', { ascending: false })
      .limit(limit)
    if (error) throw error
    return data || []
  },
  ['casos-esquecidos-get-recent-contos'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export const getTotalContos = unstable_cache(
  async (siteId: string): Promise<number> => {
    const supabase = await createPublicClient()
    const { count, error } = await supabase
      .from('contos')
      .select('*', { count: 'exact', head: true })
      .eq('site_id', siteId)
      .eq('publicado', true)
    if (error) throw error
    return count || 0
  },
  ['casos-esquecidos-get-total-contos'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export const getContosByTema = unstable_cache(
  async (siteId: string, tema: string): Promise<Conto[]> => {
    const supabase = await createPublicClient()
    const { data, error } = await supabase
      .from('contos')
      .select('*')
      .eq('site_id', siteId)
      .eq('publicado', true)
      .contains('temas', [tema])
      .order('numero', { ascending: true })
    if (error) throw error
    return data || []
  },
  ['casos-esquecidos-get-contos-by-tema'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

const buscarContosRelacionadosSemCache = async (siteId: string, temas: string[], numeroAtual: number, limit = 3): Promise<Conto[]> => {
  if (!temas || temas.length === 0) return []
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('contos')
    .select('*')
    .eq('site_id', siteId)
    .eq('publicado', true)
    .neq('numero', numeroAtual)
    .overlaps('temas', temas)
  if (error) throw error
  if (!data) return []

  const comContagem = data.map(c => ({
    conto: c,
    comuns: c.temas ? c.temas.filter((t: string) => temas.includes(t)).length : 0,
  }))
  // Desempate em rodízio a partir do conto atual (18/12): antes era por
  // número crescente, então todo conto de um tema indicava sempre os
  // mesmos 3 mais antigos — os demais ficavam sem link interno (e o Search
  // Console mostrava contos "rastreados, mas não indexados"). Agora cada
  // conto indica os próximos do mesmo tema, dando a volta no fim da lista.
  const distancia = (n: number) => (n - numeroAtual + 100000) % 100000
  comContagem.sort((a, b) => b.comuns - a.comuns || distancia(a.conto.numero) - distancia(b.conto.numero))
  return comContagem.slice(0, limit).map(x => x.conto)
}

/** Pega `n` itens de `lista` a partir de `inicio`, dando a volta no fim.
 *  Determinístico (a página é estática): cada página indica um trecho
 *  diferente da lista, e todos os itens recebem links por igual. */
export function emRodizio<T>(lista: T[], inicio: number, n: number): T[] {
  if (lista.length === 0) return []
  const qtd = Math.min(n, lista.length)
  return Array.from({ length: qtd }, (_, i) => lista[(((inicio + i) % lista.length) + lista.length) % lista.length])
}

export const getContosRelacionados = unstable_cache(
  buscarContosRelacionadosSemCache,
  ['casos-esquecidos-get-contos-relacionados-v2'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export const getContoAdjacente = unstable_cache(
  async (siteId: string, numero: number, direcao: 'anterior' | 'proximo'): Promise<Conto | null> => {
    const supabase = await createPublicClient()
    const query = supabase
      .from('contos')
      .select('*')
      .eq('site_id', siteId)
      .eq('publicado', true)

    const { data, error } = direcao === 'anterior'
      ? await query.lt('numero', numero).order('numero', { ascending: false }).limit(1)
      : await query.gt('numero', numero).order('numero', { ascending: true }).limit(1)
    if (error) throw error
    return data && data.length > 0 ? data[0] : null
  },
  ['casos-esquecidos-get-conto-adjacente'],
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

export type CasoAgendado = { numero: number; titulo: string; data_publicacao: string }

export const getCasosAgendados = unstable_cache(
  async (siteId: string): Promise<CasoAgendado[]> => {
    const supabase = await createPublicClient()
    const { data, error } = await supabase.rpc('casos_agendados_publicos', { p_site_id: siteId })
    if (error) throw error
    return data || []
  },
  ['casos-esquecidos-get-casos-agendados'],
  // revalidate curto (5min): esta lista muda de "não existe ainda" pra
  // "existe" no exato instante em que a data agendada chega — não é
  // uma escrita do admin (que já invalida via tag), é a passagem do
  // tempo. 1h de cache aqui atrasaria demais o card "selado" virar
  // conto de verdade no arquivo.
  { revalidate: 604800, tags: [CACHE_TAG_CONTOS] }
)

// ── Admin: escreve/edita, respeitando RLS (usuário autenticado com
//    membership no tenant — mesmo padrão de login/auth do resto da
//    plataforma, sem bypass via service_role) ───────────────────────

export async function getAllContosAdmin(siteId: string): Promise<Conto[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('contos')
    .select('*')
    .eq('site_id', siteId)
    .order('numero', { ascending: false })
  if (error) throw error
  return data || []
}

export async function getContoBySlugAdmin(siteId: string, slug: string): Promise<Conto | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('contos')
    .select('*')
    .eq('site_id', siteId)
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function getUltimoContoPorNumero(siteId: string): Promise<Conto | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('contos')
    .select('*')
    .eq('site_id', siteId)
    .order('numero', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}
