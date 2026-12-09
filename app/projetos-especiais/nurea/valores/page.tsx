import type { Metadata } from 'next'
import Link from 'next/link'
import { VALORES, nuHref, nuUrl, schemaBreadcrumb } from '@/lib/nurea'
import { Crumbs, Cta, JsonLd } from '../_ui'

const DESC =
  'Valores das sessões com a psicóloga Daniele Pontes em Mogi das Cruzes: entrevista inicial R$ 150, psicoterapia (TCC) a partir de R$ 150 e reabilitação neuropsicológica a partir de R$ 200.'

export const metadata: Metadata = {
  title: 'Valores das Sessões — Psicóloga em Mogi das Cruzes',
  description: DESC,
  alternates: { canonical: '/valores' },
  openGraph: { title: 'Valores das sessões', description: DESC, url: nuUrl('/valores') },
}

export default function Valores() {
  return (
    <>
      <JsonLd data={schemaBreadcrumb([{ nome: 'Valores', path: '/valores' }])} />
      <header className="nu-pagehead">
        <div className="nu-wrap">
          <Crumbs itens={[{ nome: 'Valores' }]} />
          <h1>Valores das sessões</h1>
          <p className="nu-lead">Transparência desde o primeiro contato. O valor exato é confirmado antes de começar, de acordo com o formato do atendimento.</p>
        </div>
      </header>

      <section className="nu-sec">
        <div className="nu-wrap">
          <ul className="nu-prices">
            {VALORES.map(v => (
              <li key={v.nome}>
                <h2 style={{ fontSize: '1.3rem' }}>{v.nome}</h2>
                <span className="nu-price">{v.valor}</span>
                <p>{v.desc}</p>
              </li>
            ))}
          </ul>

          <div className="nu-prose nu-narrow" style={{ marginTop: '3rem' }}>
            <h2>Informações importantes</h2>
            <ul>
              <li>Não há atendimento por convênio.</li>
              <li>Atendimento social: consulte a disponibilidade de vagas.</li>
              <li>Psicoterapia para adultos e idosos, presencial ou online. Outras modalidades (como casais e jovens): consulte a disponibilidade.</li>
              <li>Avaliação neuropsicológica: não é realizada aqui, mas indicamos profissionais da região (infantil e adulto).</li>
              <li>Na reabilitação em domicílio, o valor considera o tempo de sessão, os recursos utilizados e o deslocamento.</li>
            </ul>
            <p>
              Veja como funciona cada atendimento em{' '}
              <Link href={nuHref('/terapia-cognitivo-comportamental')}>Psicoterapia (TCC)</Link> e{' '}
              <Link href={nuHref('/reabilitacao-neuropsicologica')}>Reabilitação neuropsicológica</Link>.
            </p>
          </div>
        </div>
      </section>
      <Cta titulo="Ficou com alguma dúvida sobre valores?" texto="Mande uma mensagem com o tipo de atendimento que você procura e eu respondo com as condições." msg="Olá, Daniele! Gostaria de tirar uma dúvida sobre valores." />
    </>
  )
}
