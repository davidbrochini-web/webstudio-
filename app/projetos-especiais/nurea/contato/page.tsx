import type { Metadata } from 'next'
import Link from 'next/link'
import { FAQ_GERAL, NU, nuHref, nuUrl, nuWhats, schemaBreadcrumb } from '@/lib/nurea'
import { Crumbs, FaqList, IconCal, IconWhats, JsonLd } from '../_ui'

const DESC =
  'Fale com a psicóloga Daniele Pontes: WhatsApp (11) 97460-7066. Consultório na Rua Princesa Isabel de Bragança, 145, Sala 41, Centro de Mogi das Cruzes. Presencial, online e em domicílio.'

export const metadata: Metadata = {
  title: 'Contato e Endereço — Psicóloga no Centro de Mogi das Cruzes',
  description: DESC,
  alternates: { canonical: '/contato' },
  openGraph: { title: 'Contato — Daniele Pontes, psicóloga', description: DESC, url: nuUrl('/contato') },
}

export default function Contato() {
  return (
    <>
      <JsonLd data={schemaBreadcrumb([{ nome: 'Contato', path: '/contato' }])} />
      <header className="nu-pagehead">
        <div className="nu-wrap">
          <Crumbs itens={[{ nome: 'Contato' }]} />
          <h1>Contato e agendamento</h1>
          <p className="nu-lead">Marque pela agenda do site ou escreva direto pelo WhatsApp. Nos dois casos, combinamos juntos a sua entrevista inicial.</p>
        </div>
      </header>

      <section className="nu-sec">
        <div className="nu-wrap nu-contact">
          <div className="nu-box">
            <h2 style={{ fontSize: '1.5rem' }}>Agenda</h2>
            <p className="nu-muted" style={{ marginTop: '.6rem' }}>Escolha assunto, formato, dia e horário de preferência. O pedido chega pronto para a Daniele confirmar.</p>
            <Link className="nu-btn nu-btn--primary" href={nuHref('/agendar')}><IconCal /> Marcar horário</Link>
          </div>
          <div className="nu-box">
            <h2 style={{ fontSize: '1.5rem' }}>WhatsApp</h2>
            <p className="nu-muted" style={{ marginTop: '.6rem' }}>{NU.telefoneExibicao}</p>
            <a className="nu-btn nu-btn--ghost" href={nuWhats()} target="_blank" rel="noopener noreferrer"><IconWhats /> Chamar no WhatsApp</a>
          </div>
          <div className="nu-box">
            <h2 style={{ fontSize: '1.5rem' }}>Consultório</h2>
            <address>
              {NU.endereco.rua}<br />
              {NU.endereco.bairro} · {NU.endereco.cidade} — {NU.endereco.uf}
            </address>
            <a className="nu-btn nu-btn--ghost" href={NU.mapsUrl} target="_blank" rel="noopener noreferrer">Abrir no mapa</a>
          </div>
          <div className="nu-box">
            <h2 style={{ fontSize: '1.5rem' }}>Online</h2>
            <p className="nu-muted" style={{ marginTop: '.6rem' }}>Psicoterapia por videochamada para adultos e idosos.</p>
          </div>
          <div className="nu-box">
            <h2 style={{ fontSize: '1.5rem' }}>Em domicílio</h2>
            <p className="nu-muted" style={{ marginTop: '.6rem' }}>Reabilitação neuropsicológica em casa, em Mogi das Cruzes e região, mediante disponibilidade.</p>
          </div>
        </div>
      </section>

      <section className="nu-sec nu-sec--tint">
        <div className="nu-wrap nu-narrow">
          <div className="nu-head"><h2>Dúvidas frequentes</h2></div>
          <FaqList faq={FAQ_GERAL} />
        </div>
      </section>
    </>
  )
}
