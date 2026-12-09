import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { NU, POSTS, fmtData, getPost, getTratamento, nuHref, nuUrl, nuWhats, schemaBreadcrumb } from '@/lib/nurea'
import { Crumbs, Cta, IconWhats, JsonLd } from '../../_ui'

export const dynamicParams = false
export function generateStaticParams() {
  return POSTS.map(p => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = getPost(slug)
  if (!p) return {}
  return {
    title: p.titulo,
    description: p.seoDescription,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { title: p.titulo, description: p.seoDescription, url: nuUrl(`/blog/${p.slug}`), type: 'article', publishedTime: p.data, authors: [NU.profissional] },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = getPost(slug)
  if (!p) notFound()
  const t = getTratamento(p.relacionado)
  const outros = POSTS.filter(o => o.slug !== p.slug).slice(0, 2)

  return (
    <>
      <JsonLd
        data={[
          schemaBreadcrumb([{ nome: 'Blog', path: '/blog' }, { nome: p.titulo, path: `/blog/${p.slug}` }]),
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: p.titulo,
            description: p.seoDescription,
            datePublished: p.data,
            dateModified: p.data,
            inLanguage: 'pt-BR',
            mainEntityOfPage: nuUrl(`/blog/${p.slug}`),
            image: nuUrl('/nurea/og.jpg'),
            author: { '@id': `${nuUrl('')}/#daniele` },
            publisher: { '@id': `${nuUrl('')}/#consultorio` },
          },
        ]}
      />
      <header className="nu-pagehead">
        <div className="nu-wrap nu-narrow">
          <Crumbs itens={[{ nome: 'Blog', path: '/blog' }, { nome: p.categoria }]} />
          <h1>{p.titulo}</h1>
          <p className="nu-lead">{p.resumo}</p>
          <div className="nu-byline">
            <Image src="/nurea/daniele-pontes.webp" alt="" width={1000} height={1500} />
            <div>
              <strong>{NU.profissional}</strong>
              {NU.titulo} · {NU.crp} · <time dateTime={p.data}>{fmtData(p.data)}</time> · {p.leitura} de leitura
            </div>
          </div>
        </div>
      </header>

      <article className="nu-article">
        <div className="nu-wrap nu-narrow nu-prose">
          {p.corpo.map((b, i) => (
            <section key={i}>
              {b.h2 && <h2>{b.h2}</h2>}
              {b.p.map(x => <p key={x.slice(0, 40)} style={{ marginTop: '1.1rem' }}>{x}</p>)}
              {b.lista && <ul>{b.lista.map(l => <li key={l}>{l}</li>)}</ul>}
            </section>
          ))}

          {t && (
            <p className="nu-note">
              Quer saber como isso funciona na prática? Veja a página de <Link href={nuHref(`/${t.slug}`)}>{t.nome}</Link>.
            </p>
          )}
          <p className="nu-note">
            Este texto é informativo e não substitui uma avaliação profissional individual. Em situação de emergência, ligue 192 (SAMU) ou 188 (CVV).
          </p>
          <p>
            <a className="nu-btn nu-btn--primary" href={nuWhats(t?.whatsMsg)} target="_blank" rel="noopener noreferrer"><IconWhats /> Conversar com a Daniele</a>
          </p>
        </div>
      </article>

      <section className="nu-sec nu-sec--tint">
        <div className="nu-wrap">
          <div className="nu-head"><h2>Continue lendo</h2></div>
          <ul className="nu-posts">
            {outros.map(o => (
              <li key={o.slug}>
                <Link className="nu-card" href={nuHref(`/blog/${o.slug}`)}>
                  <div className="nu-post__meta"><span className="nu-tag">{o.categoria}</span><span>{o.leitura} de leitura</span></div>
                  <h3>{o.titulo}</h3>
                  <p>{o.resumo}</p>
                  <span className="nu-card__more">Ler texto →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Cta />
    </>
  )
}
