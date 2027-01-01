import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/casos-esquecidos/Header'
import Footer from '@/components/casos-esquecidos/Footer'
import GradeDeCartoes from '@/components/casos-esquecidos/GradeDeCartoes'
import LendaCard from '@/components/casos-esquecidos/LendaCard'
import { getSiteEspecial, SITE_URL_BASE, getBasePath, ogBase } from '@/lib/casos-esquecidos'
import { getAllLendas } from '@/lib/lendas'

export const revalidate = 604800 // ISR 7 dias (só rede de segurança). Publicação agendada e edição entram na hora via /api/cron/revalidar-casos-esquecidos

const DESC = 'Lendas urbanas e creepypastas explicadas: como cada uma funciona, de onde veio, o que é verdade e o conto de terror do arquivo inspirado nela.'

export const metadata: Metadata = {
  title: 'Lendas Urbanas e Creepypastas Explicadas', // ≤60 c/ template
  description: DESC,
  alternates: { canonical: `${SITE_URL_BASE}/lendas` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
  openGraph: {
    ...ogBase('/lendas'),
    title: 'Lendas Urbanas e Creepypastas Explicadas — Casos Esquecidos',
    description: DESC,
    type: 'website',
    images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: 'Lendas urbanas explicadas' }],
  },
}

export default async function LendasPage() {
  const site = await getSiteEspecial()
  const base = await getBasePath()
  const lendas = await getAllLendas(site.id)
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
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
          <GradeDeCartoes cartoes={lendas.map((l, i) => <LendaCard key={l.id} lenda={l} priority={i < 3} />)} />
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
