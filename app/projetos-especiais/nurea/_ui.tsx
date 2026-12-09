import Image from 'next/image'
import Link from 'next/link'
import { NU, TRATAMENTOS, nuHref, nuWhats, type Faq } from '@/lib/nurea'

export function IconWhats() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.82 2.42a8.2 8.2 0 0 1 2.42 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24ZM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.25 1.05.4 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29-.25-.12-1.47-.72-1.69-.81-.23-.08-.4-.12-.56.13-.17.25-.64.81-.78.97-.15.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43l-.46-.01Z" />
    </svg>
  )
}

export function IconCal() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="16.5" rx="3" /><path d="M8 2.5v4M16 2.5v4M3 10h18M8 14.5h.01M12 14.5h.01M16 14.5h.01M8 18h.01M12 18h.01" />
    </svg>
  )
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

const NAV = [
  { href: '/sobre', label: 'Sobre' },
  { href: '/#atendimentos', label: 'Atendimentos' },
  { href: '/valores', label: 'Valores' },
  { href: '/blog', label: 'Blog' },
  { href: '/contato', label: 'Contato' },
]

export function Header() {
  return (
    <>
      <div className="nu-demo" role="note">
        Prévia de apresentação preparada pela Agência Omnidesign. Textos e valores sujeitos à revisão da profissional.
      </div>
      <header className="nu-header">
        <div className="nu-wrap nu-header__in">
          <Link href={nuHref('')} className="nu-logo" aria-label="Nurea — página inicial">
            <Image src="/nurea/logo.png" alt="Nurea — Núcleo de Reabilitação Neuropsicológica e Psicologia Clínica" width={720} height={276} priority />
          </Link>
          <nav className="nu-nav" aria-label="Principal">
            {NAV.map(n => (
              <Link key={n.href} href={nuHref(n.href)}>{n.label}</Link>
            ))}
          </nav>
          <Link className="nu-btn nu-btn--primary nu-btn--desk" href={nuHref('/agendar')}>
            <IconCal /> Agendar conversa
          </Link>
          <details className="nu-menu">
            <summary aria-label="Abrir menu">Menu</summary>
            <nav className="nu-menu__panel" aria-label="Menu">
              <Link href={nuHref('')}>Início</Link>
              {NAV.map(n => (
                <Link key={n.href} href={nuHref(n.href)}>{n.label}</Link>
              ))}
              <Link className="nu-btn nu-btn--primary" href={nuHref('/agendar')}>
                <IconCal /> Marcar horário
              </Link>
            </nav>
          </details>
        </div>
      </header>
    </>
  )
}

export function Footer() {
  return (
    <footer className="nu-footer">
      <div className="nu-wrap">
        <div className="nu-footer__grid">
          <div>
            <Image src="/nurea/logo.png" alt="Nurea" width={720} height={276} />
            <p style={{ marginTop: '1.1rem', maxWidth: '24rem' }}>
              Psicoterapia e reabilitação neuropsicológica para adultos e idosos em {NU.regiao}. Presencial, online e em domicílio.
            </p>
            <p className="nu-footer__crp">{NU.profissional} · {NU.titulo} · {NU.crp}</p>
          </div>
          <div>
            <h3>Atendimentos</h3>
            <ul>
              {TRATAMENTOS.map(t => (
                <li key={t.slug}><Link href={nuHref(`/${t.slug}`)}>{t.nome}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Contato</h3>
            <ul>
              <li><a href={nuWhats()} target="_blank" rel="noopener noreferrer">WhatsApp {NU.telefoneExibicao}</a></li>
              <li><a href={NU.mapsUrl} target="_blank" rel="noopener noreferrer">{NU.endereco.rua}<br />{NU.endereco.bairro}, {NU.endereco.cidade} — {NU.endereco.uf}</a></li>
              <li><Link href={nuHref('/valores')}>Valores</Link></li>
              <li><Link href={nuHref('/blog')}>Blog</Link></li>
            </ul>
          </div>
        </div>
        <div className="nu-footer__legal">
          <p>
            Este site tem caráter informativo e não substitui avaliação profissional. Em situação de emergência ou risco à vida, ligue 192 (SAMU) ou 188 (CVV — Centro de Valorização da Vida, 24 horas).
          </p>
          <p>© {new Date().getFullYear()} Nurea · {NU.profissional} · {NU.crp}</p>
        </div>
      </div>
      <a className="nu-fab" href={nuWhats()} target="_blank" rel="noopener noreferrer" aria-label="Conversar pelo WhatsApp">
        <IconWhats />
      </a>
    </footer>
  )
}

export function Crumbs({ itens }: { itens: { nome: string; path?: string }[] }) {
  return (
    <nav aria-label="Você está em">
      <ol className="nu-crumbs">
        <li><Link href={nuHref('')}>Início</Link></li>
        {itens.map(i => (
          <li key={i.nome}>{i.path ? <Link href={nuHref(i.path)}>{i.nome}</Link> : <span aria-current="page">{i.nome}</span>}</li>
        ))}
      </ol>
    </nav>
  )
}

export function FaqList({ faq }: { faq: Faq[] }) {
  return (
    <div className="nu-faq">
      {faq.map(f => (
        <details key={f.p}>
          <summary>{f.p}</summary>
          <p>{f.r}</p>
        </details>
      ))}
    </div>
  )
}

export function Cta({ titulo = 'Vamos conversar?', texto, msg, assunto }: { titulo?: string; texto?: string; msg?: string; assunto?: string }) {
  return (
    <section className="nu-sec" style={{ paddingBottom: 0 }}>
      <div className="nu-wrap">
        <div className="nu-cta">
          <h2>{titulo}</h2>
          <p>{texto ?? 'A mudança começa com um primeiro passo. Escolha o melhor dia e horário para você e combinamos a sua entrevista inicial.'}</p>
          <div className="nu-btns">
            <Link className="nu-btn nu-btn--light" href={nuHref(assunto ? `/agendar?assunto=${assunto}` : '/agendar')}>
              <IconCal /> Escolher meu horário
            </Link>
            <a className="nu-btn nu-btn--onDark" href={nuWhats(msg)} target="_blank" rel="noopener noreferrer">
              <IconWhats /> Prefiro escrever
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CardsTratamentos() {
  return (
    <ul className="nu-cards">
      {TRATAMENTOS.map(t => (
        <li key={t.slug}>
          <Link className="nu-card" href={nuHref(`/${t.slug}`)}>
            <div className="nu-card__tags">{t.modalidades.map(m => <span className="nu-tag" key={m}>{m}</span>)}</div>
            <h3>{t.nome}</h3>
            <p>{t.paraQuem}</p>
            <span className="nu-card__more">Saiba mais →</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
