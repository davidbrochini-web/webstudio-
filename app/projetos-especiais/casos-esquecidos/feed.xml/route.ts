import { getSiteEspecial, getAllContos, imagemAbsoluta, SITE_URL_BASE } from '@/lib/casos-esquecidos'
import { getAllDocumentarios } from '@/lib/documentarios'
import { getAllLendas } from '@/lib/lendas'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const site = await getSiteEspecial()
  const [contos, docs, lendas] = await Promise.all([getAllContos(site.id), getAllDocumentarios(site.id), getAllLendas(site.id)])
  // As três áreas do site num feed só, do mais novo pro mais antigo
  const itens = [
    ...contos.map(c => ({ caminho: `/contos/${c.slug}`, titulo: c.titulo, tipo: 'Conto de terror', c })),
    ...docs.map(c => ({ caminho: `/arquivos/${c.slug}`, titulo: c.titulo, tipo: 'Caso real', c })),
    ...lendas.map(c => ({ caminho: `/lendas/${c.slug}`, titulo: c.titulo, tipo: 'Lenda urbana', c })),
  ].map(i => ({ ...i, data: new Date(i.c.data_publicacao || i.c.created_at) }))
    .sort((a, b) => b.data.getTime() - a.data.getTime())

  const items = itens.map(({ caminho, titulo, tipo, data, c }) => {
    const url = `${SITE_URL_BASE}${caminho}`
    return `
    <item>
      <title>${escapeXml(titulo)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(c.resumo)}</description>
      <category>${tipo}</category>
      <pubDate>${data.toUTCString()}</pubDate>
      <dc:creator>D. Broch</dc:creator>
      ${c.imagem_url ? `<enclosure url="${escapeXml(imagemAbsoluta(c.imagem_url) || '')}" length="0" type="image/jpeg" />` : ''}
    </item>`
  }).join('')

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Casos Esquecidos: contos de terror, lendas urbanas e casos reais</title>
    <link>${SITE_URL_BASE}</link>
    <description>Contos de terror grátis, lendas urbanas explicadas e casos reais sem explicação, por D. Broch.</description>
    <language>pt-BR</language>
    <atom:link href="${SITE_URL_BASE}/feed.xml" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  })
}
