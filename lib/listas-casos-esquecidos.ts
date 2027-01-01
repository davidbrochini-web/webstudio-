import type { Conto } from '@/lib/casos-esquecidos'

/**
 * Seleções editoriais do Casos Esquecidos.
 *
 * Por que existem (23/12/2026): /creepypasta-brasileira listava exatamente
 * a soma de dois temas (22 de 22 contos) e /contos/suspense a soma de
 * outros dois. Para o Google eram páginas repetidas. Agora cada uma tem
 * uma seleção própria, em grupos, e a lista completa fica só na página do
 * tema. Slug que ainda não foi publicado é ignorado.
 */
export interface GrupoContos {
  titulo: string
  texto: string
  slugs: string[]
}

export const GRUPOS_CREEPYPASTA: GrupoContos[] = [
  {
    titulo: 'Creepypastas que começam no celular',
    texto: 'Grupo sem nome, mensagem de quem já morreu, aparelho usado que ainda obedece ao dono antigo. A creepypasta nasceu na tela, e é nela que o brasileiro passa o dia.',
    slugs: ['o-grupo', 'amigo-sugerido', 'visto-por-ultimo-as-03h14', 'modo-soneca'],
  },
  {
    titulo: 'Lendas brasileiras em formato creepypasta',
    texto: 'Histórias que sua avó já contava, agora com metrô lotado, aplicativo de entrega e rodovia federal.',
    slugs: ['quem-carrega-o-saco', 'sem-cabeca-na-br', 'chupacabra-delivery', 'debaixo-da-marquise'],
  },
  {
    titulo: 'Clássicos da internet com sotaque daqui',
    texto: 'Medos que correram o mundo em fórum e vídeo, reescritos do zero no Brasil: outro lugar, outra gente, o mesmo motivo para não apagar a luz.',
    slugs: ['o-ritual-do-elevador', 'o-peso-no-peito', 'linha-de-transmissao', 'sorriso', 'rim', 'vigilia'],
  },
]

export const GRUPOS_SUSPENSE: GrupoContos[] = [
  {
    titulo: 'Suspense dentro de casa',
    texto: 'O lugar mais seguro do mundo, com um detalhe fora do lugar. Uma carta, um copo, uma porta a mais no corredor.',
    slugs: ['o-apartamento-7', 'o-que-ficou-na-casa', 'copo-dagua', 'corredor-aceso'],
  },
  {
    titulo: 'Suspense no trabalho',
    texto: 'Gente que só queria terminar o turno e reparou numa conta que não fecha.',
    slugs: ['o-inventario', 'jejum', 'o-espelho-do-elevador', 'o-regente'],
  },
  {
    titulo: 'Alguém sabe demais',
    texto: 'A ameaça tem voz, tem rosto ou paga metade do aluguel. O difícil é provar.',
    slugs: ['a-voz-no-fone', 'boa-vizinha', 'varal', 'despejo'],
  },
]

/**
 * Contos que o Google rastreou e não indexou (Search Console, 23/12/2026).
 * A home é a página mais forte do site: o link direto dela ajuda a sair
 * dessa lista. Rever quando o relatório de indexação mudar.
 */
export const DO_FUNDO_DO_ARQUIVO = [
  'a-boneca-do-bazar-da-igreja', 'amigo-sugerido', 'o-amuleto', 'a-entrega',
  'o-que-ficou-na-casa', 'visto-por-ultimo-as-03h14', 'o-espelho-do-elevador',
  'modo-soneca', 'jejum', 'despejo', 'o-inventario',
]

/**
 * Primeira dobra de /livros-de-terror-gratis (29/12/2026): os dois contos
 * mais lidos do ano e o conto longo ligado à lenda mais buscada.
 */
export const COMECE_POR_AQUI = ['o-apartamento-7', 'sem-cabeca-na-br', 'vigilia']

/**
 * "Os mais lidos" da home. Ordem por PESSOAS (não visualizações) no GA4,
 * 01/10 a 31/12/2026: o-apartamento-7 36, tranca 28, a-entrega 27,
 * mary-celeste 8, mascaras-de-chumbo 7. As lendas são novas e ainda não
 * têm leitura para ranking: a que entra aqui sai com "Em destaque".
 * Lista manual, revista junto com cada análise do Analytics.
 */
export const MAIS_LIDOS_CONTOS = ['o-apartamento-7', 'tranca', 'a-entrega']
export const MAIS_LIDOS_REAIS = ['mary-celeste', 'mascaras-de-chumbo']
export const LENDA_EM_DESTAQUE = 'ritual-do-elevador'

/** Itens na ordem dos slugs; ignora os que não estão publicados. */
export function porSlugs<T extends { slug: string }>(itens: T[], slugs: string[]): T[] {
  return slugs
    .map(s => itens.find(c => c.slug === s))
    .filter((c): c is T => Boolean(c))
}
