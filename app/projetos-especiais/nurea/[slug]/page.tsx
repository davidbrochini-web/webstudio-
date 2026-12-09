import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { NU, POSTS, TRATAMENTOS, getTratamento, nuHref, nuUrl, nuWhats, schemaBreadcrumb, schemaFaq } from '@/lib/nurea'
import { Crumbs, Cta, FaqList, IconCal, JsonLd } from '../_ui'

// Uma página por atendimento, com URL limpa (/reabilitacao-neuropsicologica).
// Só os slugs de TRATAMENTOS existem; qualquer outro é 404.
export const dynamicParams = false
export function generateStaticParams() {
  return TRATAMENTOS.map(t => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const t = getTratamento(slug)
  if (!t) return {}
  return {
    title: t.seoTitle,
    description: t.seoDescription,
    alternates: { canonical: `/${t.slug}` },
    openGraph: { title: t.seoTitle, description: t.seoDescription, url: nuUrl(`/${t.slug}`), type: 'article' },
  }
}

export default async function TratamentoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const t = getTratamento(slug)
  if (!t) notFound()
  const posts = POSTS.filter(p => p.relacionado === t.slug)
  const outros = TRATAMENTOS.filter(o => o.slug !== t.slug).slice(0, 3)

  return (
    <>
      <JsonLd
        data={[
          schemaBreadcrumb([{ nome: t.nome, path: `/${t.slug}` }]),
          schemaFaq(t.faq),
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: t.nome,
            description: t.seoDescription,
            url: nuUrl(`/${t.slug}`),
            serviceType: t.nome,
            areaServed: { '@type': 'City', name: 'Mogi das Cruzes' },
            provider: { '@id': `${nuUrl('')}/#consultorio` },
            availableChannel: t.modalidades.map(m => ({ '@type': 'ServiceChannel', name: m })),
          },
        ]}
      />
      <header className="nu-pagehead">
        <div className="nu-wrap">
          <Crumbs itens={[{ nome: 'Atendimentos', path: '/#atendimentos' }, { nome: t.nome }]} />
          <h1>{t.h1}</h1>
          <p className="nu-lead">{t.resumo}</p>
          <div className="nu-card__tags">{t.modalidades.map(m => <span className="nu-tag" key={m}>{m}</span>)}</div>
        </div>
      </header>

      <div className="nu-wrap nu-layout">
        <article className="nu-prose">
          {t.secoes.map(s => (
            <section key={s.titulo}>
              <h2>{s.titulo}</h2>
              {s.paragrafos.map(p => <p key={p.slice(0, 40)} style={{ marginTop: '1.1rem' }}>{p}</p>)}
              {s.lista && <ul>{s.lista.map(i => <li key={i}>{i}</li>)}</ul>}
            </section>
          ))}

          <section>
            <h2>Perguntas frequentes</h2>
            <div style={{ marginTop: '1.2rem' }}><FaqList faq={t.faq} /></div>
          </section>

          {posts.length > 0 && (
            <section>
              <h2>Para ler sobre o assunto</h2>
              <ul>
                {posts.map(p => <li key={p.slug}><Link href={nuHref(`/blog/${p.slug}`)}>{p.titulo}</Link></li>)}
              </ul>
            </section>
          )}

          <p className="nu-note">
            Conteúdo informativo, escrito por {NU.profissional}, {NU.titulo.toLowerCase()} ({NU.crp}). Não substitui avaliação profissional individual.
          </p>
        </article>

        <aside className="nu-aside" aria-label="Agendamento">
          <h3>Agende uma primeira conversa</h3>
          <p>Escolha formato, dia e horário de preferência. A confirmação vem pelo WhatsApp.</p>
          <Link className="nu-btn nu-btn--primary" href={nuHref(`/agendar?assunto=${t.slug}`)}>
            <IconCal /> Marcar horário
          </Link>
          <a className="nu-aside__alt" href={nuWhats(t.whatsMsg)} target="_blank" rel="noopener noreferrer">Prefiro escrever no WhatsApp</a>
          <dl>
            <div><dt>Formato</dt><dd>{t.modalidades.join(' · ')}</dd></div>
            <div><dt>Consultório</dt><dd>{NU.endereco.rua}, {NU.endereco.bairro}, {NU.endereco.cidade} — {NU.endereco.uf}</dd></div>
            <div><dt>Valores</dt><dd><Link href={nuHref('/valores')}>Ver valores e condições</Link></dd></div>
          </dl>
        </aside>
      </div>

      <section className="nu-sec nu-sec--tint">
        <div className="nu-wrap">
          <div className="nu-head"><h2>Outros atendimentos</h2></div>
          <ul className="nu-cards">
            {outros.map(o => (
              <li key={o.slug}>
                <Link className="nu-card" href={nuHref(`/${o.slug}`)}>
                  <h3>{o.nome}</h3>
                  <p>{o.paraQuem}</p>
                  <span className="nu-card__more">Saiba mais →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta msg={t.whatsMsg} assunto={t.slug} />
    </>
  )
}
