import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/casos-esquecidos/Header'
import Footer from '@/components/casos-esquecidos/Footer'
import CaseCard from '@/components/casos-esquecidos/CaseCard'
import { getSiteEspecial, getAllContos, SITE_URL_BASE, getBasePath, ogBase } from '@/lib/casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (só rede de segurança). Publicação agendada e edição entram na hora via /api/cron/revalidar-casos-esquecidos (pg_cron horário, só quando há mudança) e pelo painel

// 23/12: Search Console mostrou "contos de suspense" (9 impressões/semana)
// e "contos psicológicos exemplos" sem página própria. Critério real, não
// só H1 trocado: entram os casos em que a tensão vem da dúvida e do que
// não se vê (terror psicológico + assombração), sem os de criatura.
// Conjunto diferente de /contos/tema/terror-psicologico (que é um tema só).
const TEMAS_SUSPENSE = ['terror-psicologico', 'assombracao']
const DESC = 'Contos de suspense para ler online: histórias completas de mistério e terror psicológico, em que o medo vem da dúvida. Grátis, sem cadastro.'

export const metadata: Metadata = {
  title: { absolute: 'Contos de Suspense para Ler Online Grátis' },
  description: DESC,
  alternates: { canonical: `${SITE_URL_BASE}/contos/suspense` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
  openGraph: {
    ...ogBase('/contos/suspense'),
    title: 'Contos de Suspense — Casos Esquecidos',
    description: 'Mistério e terror psicológico em histórias completas. Grátis, sem cadastro.',
    url: `${SITE_URL_BASE}/contos/suspense`,
    type: 'website',
    images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: 'Contos de Suspense' }],
  },
}

export default async function ContosSuspensePage() {
  const site = await getSiteEspecial()
  const base = await getBasePath()
  const todos = await getAllContos(site.id)
  const curtos = [...todos]
    .filter(c => (c.temas || []).some(t => TEMAS_SUSPENSE.includes(t)))
    .sort((a, b) => b.numero - a.numero)

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL_BASE}/contos/suspense`,
    name: 'Contos de Suspense',
    description: metadata.description,
    url: `${SITE_URL_BASE}/contos/suspense`,
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL_BASE}/#website`, name: 'Casos Esquecidos', url: SITE_URL_BASE },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: curtos.length,
      itemListElement: curtos.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL_BASE}/contos/${c.slug}`, name: c.titulo })),
    },
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL_BASE },
      { '@type': 'ListItem', position: 2, name: 'Contos', item: `${SITE_URL_BASE}/contos` },
      { '@type': 'ListItem', position: 3, name: 'Contos de Suspense', item: `${SITE_URL_BASE}/contos/suspense` },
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
            <Link href={base || '/'}>Início</Link> <span>›</span> <Link href={`${base}/contos`}>Contos</Link> <span>›</span> <strong>Contos de Suspense</strong>
          </nav>
          <div className="section-head">
            <span className="eyebrow">Suspense e mistério — {curtos.length} casos</span>
            <h1>Contos de suspense para ler</h1>
            <p>Aqui o medo não vem de monstro: vem da dúvida. Um barulho que não devia existir, uma lembrança que não bate, alguém que sabe demais. Contos de suspense e terror psicológico completos, grátis e sem cadastro. Quer algo mais direto? Veja os <Link href={`${base}/contos/tema/terror-psicologico`}>contos de terror psicológico</Link> ou as <Link href={`${base}/contos/curtos`}>histórias curtas</Link>.</p>
          </div>
          <div className="case-grid">
            {curtos.map((conto, i) => (
              <CaseCard key={conto.id} conto={conto} prefix={`${base}/contos`} priority={i < 3} />
            ))}
          </div>
          {curtos.length === 0 && (
            <p style={{ color: 'var(--paper-dim)' }}>Nenhum caso de suspense no momento — <Link href={`${base}/contos`}>veja o arquivo completo</Link>.</p>
          )}
        </div>
      </section>
      </main>
      <Footer base={base} />
    </>
  )
}
