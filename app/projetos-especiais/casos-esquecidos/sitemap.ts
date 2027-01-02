import type { MetadataRoute } from 'next'
import { getSiteEspecial, getAllContos, SITE_URL_BASE, dataModificacao, imagemAbsoluta } from '@/lib/casos-esquecidos'
import { getAllTemas } from '@/lib/temas-casos-esquecidos'
import { getAllDocumentarios } from '@/lib/documentarios'
import { getAllLendas } from '@/lib/lendas'
import { getAllStories, EN_URL } from '@/lib/casos-esquecidos-en'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSiteEspecial()
  if (!site.seo_indexavel) return []

  const contos = await getAllContos(site.id)
  const docs = await getAllDocumentarios(site.id)
  const lendas = await getAllLendas(site.id)

  // lastModified de cada lista = item mais recente DELA. Antes lendas e casos
  // reais usavam a data dos contos, e lenda nova não aparecia como novidade.
  const maisRecenteDe = (itens: Parameters<typeof dataModificacao>[0][]): string | undefined =>
    itens.length === 0 ? undefined : itens.map(dataModificacao).reduce((x, y) => (new Date(y) > new Date(x) ? y : x))
  const maisRecente = maisRecenteDe(contos)
  const recenteDocs = maisRecenteDe(docs)
  const recenteLendas = maisRecenteDe(lendas)
  const recenteSite = maisRecenteDe([...contos, ...docs, ...lendas]) // a home mostra os três

  // Capas no sitemap (Google Imagens)
  const capa = (url: string | null) => {
    const abs = imagemAbsoluta(url)
    return abs ? { images: [abs] } : {}
  }

  const estaticas: MetadataRoute.Sitemap = [
    { url: SITE_URL_BASE, lastModified: recenteSite, priority: 1, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/contos`, lastModified: maisRecente, priority: 0.9, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/livros-de-terror-gratis`, lastModified: maisRecente, priority: 0.8, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/contos/curtos`, lastModified: maisRecente, priority: 0.6, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/contos/suspense`, lastModified: maisRecente, priority: 0.6, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/contos/brasileiros`, lastModified: maisRecente, priority: 0.6, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/contos/para-dormir`, lastModified: maisRecente, priority: 0.6, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/creepypasta-brasileira`, lastModified: maisRecente, priority: 0.6, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/arquivos`, lastModified: recenteDocs, priority: 0.8, changeFrequency: 'weekly' },
    { url: `${SITE_URL_BASE}/sobre`, priority: 0.6, changeFrequency: 'monthly' },
  ]

  const temas: MetadataRoute.Sitemap = getAllTemas().map(t => ({
    url: `${SITE_URL_BASE}/contos/tema/${t.slug}`,
    lastModified: maisRecente,
    priority: 0.6,
    changeFrequency: 'weekly',
  }))

  const dinamicas: MetadataRoute.Sitemap = contos.map(c => ({
    url: `${SITE_URL_BASE}/contos/${c.slug}`,
    lastModified: dataModificacao(c),
    priority: 0.7,
    ...capa(c.imagem_url),
  }))

  const arquivos: MetadataRoute.Sitemap = docs.map(d => ({
    url: `${SITE_URL_BASE}/arquivos/${d.slug}`,
    lastModified: dataModificacao(d),
    priority: 0.7,
    ...capa(d.imagem_url),
  }))

  // Lendas: o índice só entra quando existe ao menos uma publicada
  // (sem lenda, /lendas é 404).
  const paginasLenda: MetadataRoute.Sitemap = lendas.length === 0 ? [] : [
    { url: `${SITE_URL_BASE}/lendas`, lastModified: recenteLendas, priority: 0.6, changeFrequency: 'weekly' },
    ...lendas.map(l => ({ url: `${SITE_URL_BASE}/lendas/${l.slug}`, lastModified: dataModificacao(l), priority: 0.7, ...capa(l.imagem_url) })),
  ]

  // Versão em inglês: só entra quando há história traduzida e revisada
  // (antes disso as páginas /en são noindex). Cada par PT/EN leva o
  // hreflang também no sitemap.
  const stories = await getAllStories(site.id)
  const contoSlug = new Map(contos.map(c => [c.id, c.slug]))
  const ingles: MetadataRoute.Sitemap = stories.length === 0 ? [] : [
    { url: EN_URL, priority: 0.8, changeFrequency: 'weekly', alternates: { languages: { 'pt-BR': SITE_URL_BASE, en: EN_URL } } },
    { url: `${EN_URL}/stories`, priority: 0.7, changeFrequency: 'weekly', alternates: { languages: { 'pt-BR': `${SITE_URL_BASE}/contos`, en: `${EN_URL}/stories` } } },
    { url: `${EN_URL}/about`, priority: 0.4, changeFrequency: 'monthly', alternates: { languages: { 'pt-BR': `${SITE_URL_BASE}/sobre`, en: `${EN_URL}/about` } } },
    ...stories.map(s => ({
      url: `${EN_URL}/stories/${s.slug}`,
      lastModified: s.updated_at,
      priority: 0.7,
      alternates: { languages: { 'pt-BR': `${SITE_URL_BASE}/contos/${contoSlug.get(s.conto_id) ?? s.conto.slug}`, en: `${EN_URL}/stories/${s.slug}` } },
    })),
  ]

  return [...estaticas, ...temas, ...dinamicas, ...arquivos, ...paginasLenda, ...ingles]
}
