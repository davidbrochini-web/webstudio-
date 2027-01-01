import { cortarAssustador, classeDaGrade } from '@/lib/numeros-casos-esquecidos'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import SectionBg from '@/components/casos-esquecidos/SectionBg'
import { HeaderEn, FooterEn, StoryCard, SupportEn, paypalDe } from '@/components/casos-esquecidos/en/LayoutEn'
import { getSiteEspecial, SITE_URL_BASE } from '@/lib/casos-esquecidos'
import { getAllStories, EN_URL, EN_BASE } from '@/lib/casos-esquecidos-en'

export const revalidate = 604800 // mesmo esquema do site PT: cron horário revalida quando há tradução nova

const TITLE = 'Forgotten Cases — Free Horror Stories to Read Online'
const DESC = 'Original horror short stories by Brazilian author D. Broch, free to read online. Psychological horror, urban legends and paranormal investigation. No sign-up.'

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  const stories = await getAllStories(site.id)
  // Sem nenhuma história publicada a página é "casca" — fica fora do
  // índice até o primeiro conto traduzido e revisado entrar no ar.
  const indexavel = site.seo_indexavel && stories.length > 0
  return {
    title: { absolute: TITLE },
    description: DESC,
    robots: { index: indexavel, follow: true },
    alternates: { canonical: EN_URL, languages: { 'pt-BR': SITE_URL_BASE, en: EN_URL, 'x-default': SITE_URL_BASE } },
    openGraph: {
      url: EN_URL, siteName: 'Forgotten Cases', locale: 'en_US', alternateLocale: ['pt_BR'], type: 'website',
      title: TITLE, description: DESC,
      images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: 'Forgotten Cases — horror stories by D. Broch' }],
    },
  }
}

export default async function HomeEn() {
  const site = await getSiteEspecial()
  const stories = await getAllStories(site.id)
  const paypal = paypalDe(site.textos_customizados)

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${EN_URL}#website`,
    name: 'Forgotten Cases',
    alternateName: 'Casos Esquecidos',
    url: EN_URL,
    inLanguage: 'en',
    description: DESC,
    publisher: { '@type': 'Person', name: 'D. Broch', url: `${EN_URL}/about` },
  }

  return (
    <div lang="en">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <HeaderEn />
      <main>
        <SectionBg id="stories" src="/assets/casos-esquecidos/bg/contos-grave.webp" priority>
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">The Case Archive — Free to read</span>
              <h1>Horror stories to read online, free</h1>
              <p>Short horror stories from Brazil, told by those who survived — or by those who weren&apos;t so lucky. No sign-up, no PDF: just open and read.</p>
            </div>
            {stories.length > 0 ? (
              <>
                <div className={classeDaGrade(cortarAssustador(stories, 7).length)}>
                  {cortarAssustador(stories, 7).map((s, i) => <StoryCard key={s.id} story={s} priority={i === 0} />)}
                </div>
                {stories.length > 6 && (
                  <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
                    <Link className="btn btn-ghost" href={`${EN_BASE}/stories`}>See all stories →</Link>
                  </div>
                )}
              </>
            ) : (
              <p className="archive-cta" style={{ display: 'block' }}>
                The first cases are being translated. <strong>They open here soon.</strong>
              </p>
            )}
          </div>
        </SectionBg>

        <section className="hero">
          <div className="container">
            <div className="hero-copy">
              <span className="eyebrow">Universe · Some Cases Should Stay Forgotten</span>
              <h2 className="hero-title">
                Not everything that<br />smiles at you is<br />
                <span className="accent">human.</span>
              </h2>
              <p className="hero-sub">
                Psychological horror and paranormal investigation by D. Broch. Every story is a closed case —
                but read a few and you&apos;ll start to notice the threads that tie them together.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary" href={`${EN_BASE}/stories`}>Read the stories</Link>
                <Link className="btn btn-ghost" href={`${EN_BASE}/about`}>About the author</Link>
              </div>
            </div>
            <div className="hero-covers">
              <div className="hero-cover-main">
                <Image src="/assets/casos-esquecidos/capa.jpg" alt="Cover of D. Broch's first book (Portuguese edition)" width={1024} height={1536} sizes="(max-width: 480px) 200px, (max-width: 880px) 260px, 290px" />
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
