import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/casos-esquecidos/Header'
import Footer from '@/components/casos-esquecidos/Footer'
import ListaPaginada, { temPrioridade } from '@/components/casos-esquecidos/ListaPaginada'
import LendaCard from '@/components/casos-esquecidos/LendaCard'
import { getSiteEspecial, SITE_URL_BASE, getBasePath } from '@/lib/casos-esquecidos'
import { getAllLendas } from '@/lib/lendas'

const DESC = 'Lendas urbanas e creepypastas explicadas: como cada uma funciona, de onde veio, o que é verdade e o conto de terror do arquivo inspirado nela.'

export default async function LendasArchive({ pagina }: { pagina: number }) {
  const site = await getSiteEspecial()
  const base = await getBasePath()
  // Mais recentes primeiro, como em contos e casos reais.
  const lendas = [...await getAllLendas(site.id)].sort((a, b) => b.data_publicacao.localeCompare(a.data_publicacao) || b.id - a.id)
  // Sem lenda publicada a página não existe (nada de índice vazio indexado).
  if (lendas.length === 0) notFound()

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL_BASE}/lendas`,
    name: 'Lendas urbanas e creepypastas explicadas',
    description: DESC,
    url: `${SITE_URL_BASE}/lendas`,
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL_BASE}/#website`, name: 'Casos Esquecidos', url: SITE_URL_BASE },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: lendas.length,
      itemListElement: lendas.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL_BASE}/lendas/${l.slug}`, name: l.nome })),
    },
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL_BASE },
      { '@type': 'ListItem', position: 2, name: 'Lendas', item: `${SITE_URL_BASE}/lendas` },
    ],
  }

  return (
    <>
      {pagina === 1 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header base={base} />
      <main>
      <section>
        <div className="container">
          <nav className="breadcrumbs" aria-label="Você está aqui">
            <Link href={base || '/'}>Início</Link> <span>›</span> <strong>Lendas</strong>
          </nav>
          <div className="section-head">
            <span className="eyebrow">Lendas do arquivo — {lendas.length} {lendas.length === 1 ? 'lenda explicada' : 'lendas explicadas'}</span>
            <h1>Lendas urbanas e creepypastas explicadas</h1>
            <p>Como cada lenda funciona, de onde ela veio e o que tem de verdade. No fim, o conto do arquivo que nasceu dela.</p>
          </div>
          <ListaPaginada pagina={pagina} caminho={`${base}/lendas`} nome="lendas" cartoes={lendas.map((l, i) => <LendaCard key={l.id} lenda={l} priority={temPrioridade(i)} />)} />
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link className="btn btn-ghost" href={`${base}/contos`}>Ler os contos de terror</Link>
          </div>
        </div>
      </section>
      </main>
      <Footer base={base} />
    </>
  )
}
