import type { Metadata } from 'next'
import { HeaderEn, FooterEn, StoryCard, paypalDe } from '@/components/casos-esquecidos/en/LayoutEn'
import { getSiteEspecial, SITE_URL_BASE } from '@/lib/casos-esquecidos'
import { getAllStories, EN_URL } from '@/lib/casos-esquecidos-en'

export const revalidate = 604800

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  const stories = await getAllStories(site.id)
  const desc = 'Every Forgotten Cases horror story in one archive: original short horror fiction from Brazil by D. Broch, free to read online.'
  return {
    title: { absolute: 'All Horror Stories — The Case Archive | Forgotten Cases' },
    description: desc,
    robots: { index: site.seo_indexavel && stories.length > 0, follow: true },
    alternates: { canonical: `${EN_URL}/stories`, languages: { 'pt-BR': `${SITE_URL_BASE}/contos`, en: `${EN_URL}/stories` } },
    openGraph: { url: `${EN_URL}/stories`, siteName: 'Forgotten Cases', locale: 'en_US', type: 'website', title: 'All Horror Stories — Forgotten Cases', description: desc },
  }
}

export default async function StoriesEn() {
  const site = await getSiteEspecial()
  const stories = await getAllStories(site.id)
  const paypal = paypalDe(site.textos_customizados)
  return (
    <div lang="en">
      <HeaderEn ptHref="/contos" />
      <main>
        <section>
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">The Case Archive</span>
              <h1>All horror stories</h1>
              <p>{stories.length > 0 ? `${stories.length} ${stories.length === 1 ? 'case is' : 'cases are'} open. Each one is a complete story.` : 'The first cases are being translated. They open here soon.'}</p>
            </div>
            <div className="case-grid">
              {stories.map((s, i) => <StoryCard key={s.id} story={s} priority={i === 0} />)}
            </div>
          </div>
        </section>
      </main>
      <FooterEn paypal={paypal} />
    </div>
  )
}
