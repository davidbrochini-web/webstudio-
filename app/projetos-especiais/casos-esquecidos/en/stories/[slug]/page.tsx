import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import SectionBg from '@/components/casos-esquecidos/SectionBg'
import { HeaderEn, FooterEn, StoryCard, SupportEn, paypalDe } from '@/components/casos-esquecidos/en/LayoutEn'
import { getSiteEspecial, imagemAbsoluta, htmlToText, SITE_URL_BASE } from '@/lib/casos-esquecidos'
import { getAllStories, getStoryBySlug, caseNo, storyMeta, EN_URL, EN_BASE } from '@/lib/casos-esquecidos-en'

export const revalidate = 604800

export async function generateStaticParams() {
  try {
    const site = await getSiteEspecial()
    return (await getAllStories(site.id)).map(s => ({ slug: s.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const site = await getSiteEspecial()
  const s = await getStoryBySlug(site.id, slug)
  if (!s) return {}
  const url = `${EN_URL}/stories/${s.slug}`
  const og = imagemAbsoluta(s.conto.imagem_url)
  return {
    title: { absolute: `${s.titulo} — A Horror Story | Forgotten Cases` },
    description: storyMeta(s.resumo),
    robots: { index: site.seo_indexavel, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
    alternates: { canonical: url, languages: { 'pt-BR': `${SITE_URL_BASE}/contos/${s.conto.slug}`, en: url } },
    openGraph: {
      url, siteName: 'Forgotten Cases', locale: 'en_US', alternateLocale: ['pt_BR'], type: 'article',
      title: `${s.titulo} — Horror Story by D. Broch`, description: s.resumo,
      publishedTime: s.data_publicacao, modifiedTime: s.updated_at,
      images: og ? [{ url: og, width: 1600, height: 700, alt: `Illustration for ${s.titulo}` }] : undefined,
    },
    twitter: { card: 'summary_large_image', title: `${s.titulo} — Horror Story by D. Broch`, description: s.resumo, images: og ? [og] : undefined },
  }
}

export default async function StoryEn({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const site = await getSiteEspecial()
  const s = await getStoryBySlug(site.id, slug)
  if (!s) notFound()
  const paypal = paypalDe(site.textos_customizados)
  const todas = await getAllStories(site.id)
  const outras = todas.filter(o => o.id !== s.id).slice(0, 3)
  const url = `${EN_URL}/stories/${s.slug}`
  const words = htmlToText(s.texto_html).split(/\s+/).filter(Boolean).length
  const data = new Date(s.data_publicacao).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' })

  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': ['ShortStory', 'Article'],
    '@id': `${url}#story`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: s.titulo, name: s.titulo, description: s.resumo, url,
    alternativeHeadline: caseNo(s.conto.numero),
    author: { '@type': 'Person', name: 'D. Broch', url: `${EN_URL}/about` },
    publisher: { '@type': 'Person', name: 'D. Broch', url: `${EN_URL}/about` },
    genre: ['Horror'],
    inLanguage: 'en',
    translationOfWork: { '@type': 'ShortStory', url: `${SITE_URL_BASE}/contos/${s.conto.slug}`, inLanguage: 'pt-BR' },
    isAccessibleForFree: true,
    datePublished: s.data_publicacao, dateModified: s.updated_at,
    wordCount: words, timeRequired: `PT${Math.max(1, Math.round(words / 230))}M`,
    image: imagemAbsoluta(s.conto.imagem_url) ?? undefined,
    isPartOf: { '@type': 'WebSite', '@id': `${EN_URL}#website`, name: 'Forgotten Cases', url: EN_URL },
  }).replace(/</g, '\\u003c')

  return (
    <div lang="en">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      <HeaderEn ptHref={`/contos/${s.conto.slug}`} />
      <main>
        <SectionBg as="div" className="story-header" src="/assets/casos-esquecidos/bg/livro-desk.webp" priority>
          <div className="container">
            <nav className="breadcrumbs" aria-label="You are here">
              <Link href={EN_BASE}>Home</Link> <span>›</span> <Link href={`${EN_BASE}/stories`}>Stories</Link> <span>›</span> <strong>{s.titulo}</strong>
            </nav>
            <span className="case-number">{caseNo(s.conto.numero)} — Open file</span>
            <h1>{s.titulo}</h1>
            <p className="byline">By <Link href={`${EN_BASE}/about`} style={{ color: 'var(--gold)' }}>D. Broch</Link> · Filed on {data}</p>
          </div>
        </SectionBg>

        {s.conto.imagem_url && (
          <Image src={s.conto.imagem_url} alt={`Illustration for the story ${s.titulo}`} width={1600} height={700} className="story-banner" priority sizes="100vw" />
        )}

        <article className="story-body" dangerouslySetInnerHTML={{ __html: s.texto_html }} />

        {outras.length > 0 && (
          <section className="container related-cases">
            <span className="eyebrow">More cases from the archive</span>
            <div className="case-grid">
              {outras.map(o => <StoryCard key={o.id} story={o} />)}
            </div>
          </section>
        )}

        <SupportEn paypal={paypal} />
      </main>
      <FooterEn paypal={paypal} />
    </div>
  )
}
