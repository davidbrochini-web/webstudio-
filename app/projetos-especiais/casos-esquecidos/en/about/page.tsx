import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { HeaderEn, FooterEn, SupportEn, paypalDe } from '@/components/casos-esquecidos/en/LayoutEn'
import { getSiteEspecial, SITE_URL_BASE } from '@/lib/casos-esquecidos'
import { getAllStories, EN_URL, EN_BASE } from '@/lib/casos-esquecidos-en'

export const revalidate = 604800

const DESC = 'D. Broch is a Brazilian author of psychological horror and paranormal investigation, creator of the Forgotten Cases universe of free horror stories.'

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  const stories = await getAllStories(site.id)
  return {
    title: { absolute: 'About D. Broch — Brazilian Horror Author | Forgotten Cases' },
    description: DESC,
    robots: { index: site.seo_indexavel && stories.length > 0, follow: true },
    alternates: { canonical: `${EN_URL}/about`, languages: { 'pt-BR': `${SITE_URL_BASE}/sobre`, en: `${EN_URL}/about` } },
    openGraph: { url: `${EN_URL}/about`, siteName: 'Forgotten Cases', locale: 'en_US', type: 'profile', title: { absolute: 'About D. Broch — Brazilian Horror Author | Forgotten Cases' }, description: DESC },
  }
}

export default async function AboutEn() {
  const site = await getSiteEspecial()
  const paypal = paypalDe(site.textos_customizados)
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'D. Broch',
    url: `${EN_URL}/about`,
    jobTitle: 'Writer',
    nationality: 'Brazilian',
    description: DESC,
    sameAs: ['https://www.instagram.com/db.casosesquecidos/', `${SITE_URL_BASE}/sobre`],
    knowsAbout: ['psychological horror', 'horror fiction', 'paranormal investigation'],
  }
  return (
    <div lang="en">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <HeaderEn ptHref="/sobre" />
      <main>
        <section>
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">The Author</span>
              <h1>About D. Broch</h1>
            </div>
            <div className="book-block">
              <div className="book-cover-secondary">
                <Image src="/assets/casos-esquecidos/capa.jpg" alt="Cover of D. Broch's first book (Portuguese edition)" width={1024} height={1536} sizes="(max-width: 880px) 280px, 300px" priority />
              </div>
              <div className="lore">
                <p>D. Broch is a Brazilian author of psychological horror and paranormal investigation. He writes about the cracks in the world — the places, people and things that live between what we see and what we&apos;d rather not.</p>
                <p>His first book, <em>Some Cases Should Stay Forgotten</em> (published in Portuguese), gathers eleven cases investigated by the Detective — a man who was once trapped somewhere no one should come back from, and who keeps his diary not out of vanity, but to survive.</p>
                <p>The idea behind every story is simple: real horror doesn&apos;t need gore. It needs doubt. A reflection that takes half a second too long to move. A padlock that falls open on its own. A shadow that shifts when no one is looking.</p>
                <p>Here, the stories are being translated into English, one case at a time. Each one stands alone — but read a few and you&apos;ll start to see the threads: characters who cross paths, creatures that return, a mythology slowly revealing itself.</p>
                <div className="hero-actions" style={{ marginTop: '1.5rem' }}>
                  <Link className="btn btn-primary" href={`${EN_BASE}/stories`}>Read the stories</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
        <SupportEn paypal={paypal} />
      </main>
      <FooterEn paypal={paypal} />
    </div>
  )
}
