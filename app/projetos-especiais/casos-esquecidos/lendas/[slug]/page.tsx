import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/casos-esquecidos/Header'
import Footer from '@/components/casos-esquecidos/Footer'
import CaseCard from '@/components/casos-esquecidos/CaseCard'
import LendaCard from '@/components/casos-esquecidos/LendaCard'
import SectionBg from '@/components/casos-esquecidos/SectionBg'
import { getSiteEspecial, getAllContos, emRodizio, imagemAbsoluta, htmlToText, SITE_URL_BASE, getBasePath, ogBase, metaDescricao, dataModificacao } from '@/lib/casos-esquecidos'
import { getAllLendas, getLendaBySlug } from '@/lib/lendas'
import { perguntasDaLenda, respostaCurta, fontesDaLenda } from '@/lib/geo-lendas'

export const revalidate = 604800 // ISR 7 dias (só rede de segurança). Publicação agendada e edição entram na hora via /api/cron/revalidar-casos-esquecidos

export async function generateStaticParams() {
  try {
    const site = await getSiteEspecial()
    const lendas = await getAllLendas(site.id)
    return lendas.map(l => ({ slug: l.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const site = await getSiteEspecial()
  const lenda = await getLendaBySlug(site.id, slug)
  if (!lenda) return {}
  const ogImage = imagemAbsoluta(lenda.imagem_url)
  return {
    title: { absolute: lenda.titulo },
    description: metaDescricao(lenda.resumo, 158),
    keywords: lenda.palavras_chave,
    robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
    openGraph: {
      ...ogBase(`/lendas/${lenda.slug}`),
      title: lenda.titulo,
      description: lenda.resumo,
      images: ogImage
        ? [{ url: ogImage, width: 1600, height: 700, alt: lenda.imagem_alt || lenda.nome }]
        : [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630 }],
      type: 'article',
      publishedTime: lenda.data_publicacao,
      modifiedTime: dataModificacao(lenda),
      tags: lenda.palavras_chave,
    },
    twitter: {
      card: 'summary_large_image',
      title: lenda.titulo,
      description: lenda.resumo,
      images: ogImage ? [ogImage] : [`${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`],
    },
    alternates: { canonical: `${SITE_URL_BASE}/lendas/${lenda.slug}` },
  }
}

export default async function LendaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const site = await getSiteEspecial()
  const base = await getBasePath()
  const lenda = await getLendaBySlug(site.id, slug)
  if (!lenda) notFound()

  const [todas, contos] = await Promise.all([getAllLendas(site.id), getAllContos(site.id)])
  // O conto do arquivo inspirado na lenda (a RLS já tira conto ainda não publicado).
  const conto = lenda.conto_id ? contos.find(c => c.id === lenda.conto_id) : undefined
  const demais = todas.filter(l => l.id !== lenda.id)
  const outras = emRodizio(demais, Math.max(0, demais.findIndex(l => l.nome > lenda.nome)), 3)

  const url = `${SITE_URL_BASE}/lendas/${lenda.slug}`
  const wordCount = htmlToText(lenda.texto_html).split(/\s+/).filter(Boolean).length
  const imagemAbs = imagemAbsoluta(lenda.imagem_url)

  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#lenda`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: lenda.titulo,
    description: lenda.resumo,
    about: { '@type': 'Thing', name: lenda.nome, description: `${lenda.nome} — lenda urbana` },
    author: { '@type': 'Person', name: 'D. Broch', url: `${SITE_URL_BASE}/sobre` },
    publisher: { '@type': 'Person', name: 'D. Broch', url: `${SITE_URL_BASE}/sobre` },
    url,
    genre: ['Lenda urbana', 'Creepypasta', 'Terror'],
    keywords: lenda.palavras_chave.join(', '),
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
    datePublished: lenda.data_publicacao,
    dateModified: dataModificacao(lenda),
    wordCount,
    abstract: respostaCurta(lenda.texto_html),
    citation: fontesDaLenda(lenda.texto_html),
    image: imagemAbs ? { '@type': 'ImageObject', url: imagemAbs, width: 1600, height: 700 } : undefined,
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL_BASE}/#website`, name: 'Casos Esquecidos', url: SITE_URL_BASE },
  })
  const perguntas = perguntasDaLenda(lenda.texto_html)
  const faqJson = perguntas.length > 0 ? JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#perguntas`,
    inLanguage: 'pt-BR',
    isPartOf: { '@type': 'WebPage', '@id': url },
    mainEntity: perguntas.map(p => ({
      '@type': 'Question',
      name: p.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: p.resposta },
    })),
  }) : null
  const breadcrumbJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL_BASE },
      { '@type': 'ListItem', position: 2, name: 'Lendas', item: `${SITE_URL_BASE}/lendas` },
      { '@type': 'ListItem', position: 3, name: lenda.nome, item: url },
    ],
  })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      {faqJson && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson }} />}
      <Header base={base} />
      <main>
      <SectionBg as="div" className="story-header" src="/assets/casos-esquecidos/bg/livro-desk.webp" priority>
        <div className="container">
          <nav className="breadcrumbs" aria-label="Você está aqui">
            <Link href={base || '/'}>Início</Link> <span>›</span> <Link href={`${base}/lendas`}>Lendas</Link> <span>›</span> <strong>{lenda.nome}</strong>
          </nav>
          <span className="case-number">Lenda urbana — explicada</span>
          <h1>{lenda.titulo}</h1>
          <p className="byline">Por <Link href={`${base}/sobre`} style={{ color: 'var(--gold)' }}>D. Broch</Link></p>
        </div>
      </SectionBg>

      {lenda.imagem_url && (
        <Image src={lenda.imagem_url} alt={lenda.imagem_alt || lenda.nome} width={1600} height={700} className="story-banner" priority sizes="100vw" />
      )}

      <article className="story-body lenda-body" dangerouslySetInnerHTML={{ __html: lenda.texto_html }} />

      {conto && (
        <section className="container related-cases" aria-label="O conto do arquivo">
          <span className="eyebrow">O conto do arquivo — leia a nossa versão</span>
          <div className="case-grid">
            <CaseCard conto={conto} prefix={`${base}/contos`} />
          </div>
        </section>
      )}

      {outras.length > 0 && (
        <section className="container related-cases" aria-label="Outras lendas">
          <span className="eyebrow">Outras lendas explicadas</span>
          <div className="case-grid">
            {outras.map(l => <LendaCard key={l.id} lenda={l} />)}
          </div>
        </section>
      )}

      <nav className="container tema-tags" aria-label="Explore o arquivo" style={{ marginTop: '2rem' }}>
        <span className="eyebrow" style={{ width: '100%' }}>Explore o arquivo</span>
        <Link href={`${base}/contos`} className="tema-tag">Contos de terror</Link>
        <Link href={`${base}/creepypasta-brasileira`} className="tema-tag">Creepypasta brasileira</Link>
        <Link href={`${base}/arquivos`} className="tema-tag">Casos reais</Link>
      </nav>
      </main>
      <Footer base={base} />
    </>
  )
}
