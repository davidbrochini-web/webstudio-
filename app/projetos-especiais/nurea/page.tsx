import Image from 'next/image'
import Link from 'next/link'
import { FAQ_GERAL, NU, POSTS, nuHref, schemaFaq } from '@/lib/nurea'
import { CardsTratamentos, Cta, FaqList, IconCal, JsonLd } from './_ui'

export default function NureaHome() {
  return (
    <>
      <JsonLd data={schemaFaq(FAQ_GERAL)} />

      <section className="nu-hero">
        <div className="nu-wrap nu-hero__grid">
          <div>
            <p className="nu-eyebrow">Psicóloga em Mogi das Cruzes · {NU.crp}</p>
            <h1>
              Psicoterapia e reabilitação neuropsicológica, <em>no seu tempo</em>
            </h1>
            <p className="nu-lead">
              Sou a Daniele Pontes. Atendo adultos e idosos com Terapia Cognitivo-Comportamental e acompanho pessoas em reabilitação após AVC, traumatismo ou
              diagnósticos como Alzheimer e Parkinson — e as famílias que cuidam delas.
            </p>
            <div className="nu-btns">
              <Link className="nu-btn nu-btn--primary" href={nuHref('/agendar')}>
                <IconCal /> Marcar primeira conversa
              </Link>
              <Link className="nu-btn nu-btn--ghost" href={nuHref('/#atendimentos')}>Ver atendimentos</Link>
            </div>
            <ul className="nu-chips" aria-label="Formas de atendimento">
              <li className="nu-chip nu-chip--brand">Presencial no Centro de Mogi</li>
              <li className="nu-chip nu-chip--brand">Online</li>
              <li className="nu-chip nu-chip--brand">Em domicílio</li>
            </ul>
          </div>
          <div className="nu-photo">
            <Image src="/nurea/daniele-consultorio.webp" alt="Daniele Pontes, psicóloga, sorrindo em seu consultório em Mogi das Cruzes" width={892} height={976} priority />
            <p className="nu-photo__tag">
              <strong>Daniele Pontes</strong>
              Psicóloga · {NU.crp}
            </p>
          </div>
        </div>
      </section>

      <section className="nu-sec nu-sec--tint" id="atendimentos">
        <div className="nu-wrap">
          <div className="nu-head">
            <p className="nu-eyebrow">Atendimentos</p>
            <h2>Como posso ajudar</h2>
            <p className="nu-lead">Dois caminhos levam as pessoas até aqui. Escolha o que mais se parece com o seu momento.</p>
          </div>
          <div className="nu-doors">
            <div className="nu-door nu-door--a">
              <h3>Para você</h3>
              <p>Quando a ansiedade, a tristeza, o estresse ou uma perda estão pesando no dia a dia.</p>
              <ul>
                <li><Link href={nuHref('/terapia-cognitivo-comportamental')}>Psicoterapia (TCC)</Link></li>
                <li><Link href={nuHref('/luto')}>Acompanhamento no luto</Link></li>
                <li><Link href={nuHref('/apoio-a-cuidadores')}>Apoio a quem cuida</Link></li>
              </ul>
            </div>
            <div className="nu-door nu-door--b">
              <h3>Para alguém que você cuida</h3>
              <p>Quando um familiar passou por um AVC, um traumatismo ou recebeu um diagnóstico neurológico.</p>
              <ul>
                <li><Link href={nuHref('/reabilitacao-neuropsicologica')}>Reabilitação neuropsicológica</Link></li>
                <li><Link href={nuHref('/alzheimer-parkinson-e-demencias')}>Alzheimer, Parkinson e demências</Link></li>
                <li><Link href={nuHref('/atendimento-domiciliar')}>Atendimento em domicílio</Link></li>
              </ul>
            </div>
          </div>
          <CardsTratamentos />
        </div>
      </section>

      <section className="nu-sec">
        <div className="nu-wrap nu-about">
          <div className="nu-about__img">
            <Image src="/nurea/daniele-pontes.webp" alt="Retrato de Daniele Pontes, psicóloga" width={1000} height={1500} loading="lazy" />
          </div>
          <div>
            <p className="nu-eyebrow">Quem sou</p>
            <h2>Acolhimento, ética e não julgamento</h2>
            <div className="nu-stack" style={{ marginTop: '1.2rem' }}>
              <p>
                Sou psicóloga clínica especializada em Terapia Cognitivo-Comportamental e formada também em Reabilitação Neuropsicológica e Cognitiva pelo
                Hospital das Clínicas da Universidade de São Paulo (USP).
              </p>
              <p className="nu-muted">
                Aqui, você participa do seu planejamento terapêutico. Cada pessoa traz uma história única, então cada plano é construído a partir da sua
                demanda, respeitando o seu espaço e o seu tempo.
              </p>
            </div>
            <ul className="nu-creds">
              <li><div><strong>Terapia Cognitivo-Comportamental (TCC)</strong><span>Psicologia clínica para adultos e idosos</span></div></li>
              <li><div><strong>Reabilitação Neuropsicológica e Cognitiva</strong><span>Hospital das Clínicas da USP</span></div></li>
              <li><div><strong>Plano de Cuidados para Paciente em Final de Vida</strong><span>Atualização pelo Hospital Israelita Albert Einstein</span></div></li>
            </ul>
            <p style={{ marginTop: '1.5rem' }}><Link href={nuHref('/sobre')}><strong>Conheça minha trajetória →</strong></Link></p>
          </div>
        </div>
      </section>

      <section className="nu-sec" style={{ paddingBottom: 0 }}>
        <div className="nu-wrap">
          <div className="nu-book">
            <div>
              <p className="nu-eyebrow">Agenda</p>
              <h2>Escolha o melhor horário para você</h2>
              <p className="nu-muted" style={{ marginTop: '.7rem' }}>Assunto, formato, dia e horário: em menos de um minuto o seu pedido chega pronto para a Daniele confirmar.</p>
            </div>
            <div className="nu-book__days" aria-hidden="true">
              <span>seg<strong>·</strong></span><span>ter<strong>·</strong></span><span>qua<strong>·</strong></span><span>qui<strong>·</strong></span><span>sex<strong>·</strong></span>
            </div>
            <Link className="nu-btn nu-btn--primary" href={nuHref('/agendar')}><IconCal /> Marcar horário</Link>
          </div>
        </div>
      </section>

      <section className="nu-sec nu-sec--mint">
        <div className="nu-wrap">
          <div className="nu-head">
            <p className="nu-eyebrow">Como funciona</p>
            <h2>Do primeiro contato ao seu plano</h2>
          </div>
          <ol className="nu-steps">
            <li>
              <h3>Primeiro contato</h3>
              <p>Pela agenda do site você escolhe assunto, formato, dia e horário. O pedido chega pelo WhatsApp e a Daniele confirma.</p>
            </li>
            <li>
              <h3>Entrevista inicial</h3>
              <p>Na anamnese eu conheço suas principais queixas e expectativas. É onde começa a aliança terapêutica.</p>
            </li>
            <li>
              <h3>Plano em conjunto</h3>
              <p>Depois de entender a sua necessidade, construímos juntos o plano de terapia ou de reabilitação, com metas claras.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="nu-sec nu-quote">
        <div className="nu-wrap">
          <blockquote>
            “Cada emoção tem uma mensagem importante para você: te ajudo a lidar com ela.”
            <cite>Daniele Pontes · Psicóloga · {NU.crp}</cite>
          </blockquote>
        </div>
      </section>

      <section className="nu-sec nu-sec--tint">
        <div className="nu-wrap">
          <div className="nu-head">
            <p className="nu-eyebrow">Blog</p>
            <h2>Para ler com calma</h2>
            <p className="nu-lead">Textos para quem está vivendo um diagnóstico, cuidando de alguém ou pensando em começar a terapia.</p>
          </div>
          <ul className="nu-posts nu-posts--3">
            {POSTS.slice(0, 3).map(p => (
              <li key={p.slug}>
                <Link className="nu-card" href={nuHref(`/blog/${p.slug}`)}>
                  <div className="nu-post__meta"><span className="nu-tag">{p.categoria}</span><span>{p.leitura} de leitura</span></div>
                  <h3>{p.titulo}</h3>
                  <p>{p.resumo}</p>
                  <span className="nu-card__more">Ler texto →</span>
                </Link>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: '1.5rem' }}><Link href={nuHref('/blog')}><strong>Ver todos os textos →</strong></Link></p>
        </div>
      </section>

      <section className="nu-sec">
        <div className="nu-wrap nu-narrow">
          <div className="nu-head">
            <p className="nu-eyebrow">Dúvidas frequentes</p>
            <h2>Antes de marcar</h2>
          </div>
          <FaqList faq={FAQ_GERAL} />
          <p className="nu-muted" style={{ marginTop: '1.2rem' }}>
            Valores e condições em <Link href={nuHref('/valores')}>Valores</Link>. Consultório: {NU.endereco.rua}, {NU.endereco.bairro}, {NU.endereco.cidade} — {NU.endereco.uf}.
          </p>
        </div>
      </section>

      <Cta />
    </>
  )
}
