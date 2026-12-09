import type { Metadata } from 'next'
import Link from 'next/link'
import { NU, POSTS, fmtData, nuHref, nuUrl, schemaBreadcrumb } from '@/lib/nurea'
import { Crumbs, Cta, JsonLd } from '../_ui'

const DESC =
  'Textos da psicóloga Daniele Pontes sobre diagnóstico, reabilitação neuropsicológica, cuidado com quem cuida, luto e Terapia Cognitivo-Comportamental.'

export const metadata: Metadata = {
  title: 'Blog — Saúde Mental, Reabilitação e Cuidado',
  description: DESC,
  alternates: { canonical: '/blog' },
  openGraph: { title: 'Blog da Nurea', description: DESC, url: nuUrl('/blog') },
}

export default function Blog() {
  return (
    <>
      <JsonLd
        data={[
          schemaBreadcrumb([{ nome: 'Blog', path: '/blog' }]),
          {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'Blog da Nurea',
            url: nuUrl('/blog'),
            author: { '@id': `${nuUrl('')}/#daniele` },
            blogPost: POSTS.map(p => ({ '@type': 'BlogPosting', headline: p.titulo, url: nuUrl(`/blog/${p.slug}`), datePublished: p.data })),
          },
        ]}
      />
      <header className="nu-pagehead">
        <div className="nu-wrap">
          <Crumbs itens={[{ nome: 'Blog' }]} />
          <h1>Para ler com calma</h1>
          <p className="nu-lead">Textos para quem está vivendo um diagnóstico, cuidando de alguém ou pensando em começar a terapia. Por {NU.profissional}, {NU.crp}.</p>
        </div>
      </header>
      <section className="nu-sec">
        <div className="nu-wrap">
          <ul className="nu-posts">
            {POSTS.map(p => (
              <li key={p.slug}>
                <Link className="nu-card" href={nuHref(`/blog/${p.slug}`)}>
                  <div className="nu-post__meta"><span className="nu-tag">{p.categoria}</span><time dateTime={p.data}>{fmtData(p.data)}</time><span>· {p.leitura}</span></div>
                  <h2 style={{ fontSize: '1.45rem' }}>{p.titulo}</h2>
                  <p>{p.resumo}</p>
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
