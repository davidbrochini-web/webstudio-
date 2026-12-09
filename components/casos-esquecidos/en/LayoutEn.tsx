import Link from 'next/link'
import Image from 'next/image'
import { EN_BASE, caseNo, type Story } from '@/lib/casos-esquecidos-en'

/**
 * Peças da versão em inglês (/en). O <html lang> do app é pt-BR (layout
 * raiz da plataforma), então cada página EN envolve o conteúdo num
 * <div lang="en"> — é o que leitores de tela e o Google usam junto com
 * o hreflang. Nada de link pra Pix ou pro livro em português aqui: o
 * leitor de fora não usa nenhum dos dois.
 */
export function HeaderEn({ ptHref = '/' }: { ptHref?: string }) {
  return (
    <>
      <div className="announce-bar">
        <Link href={`${EN_BASE}/stories`}>📖 Original horror stories from Brazil — <strong>free to read</strong> →</Link>
      </div>
      <header className="site-header">
        <div className="container">
          <Link href={EN_BASE} className="brand">Forgotten<span>•</span>Cases</Link>
          <nav className="site-nav" aria-label="Main menu">
            <Link href={`${EN_BASE}/stories`}>Stories</Link>
            <Link href={`${EN_BASE}/about`}>The Author</Link>
            <Link href={`${EN_BASE}/#support`}>Support</Link>
            <Link href={ptHref} hrefLang="pt-BR" lang="pt-BR">Português</Link>
          </nav>
        </div>
      </header>
    </>
  )
}

export function FooterEn({ paypal }: { paypal?: string }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <span className="brand">Forgotten<span>•</span>Cases</span>
        <nav className="footer-links" aria-label="Footer links">
          <Link href={`${EN_BASE}/stories`}>Stories</Link>
          <Link href={`${EN_BASE}/about`}>The Author</Link>
          {paypal && <a href={paypal} target="_blank" rel="noopener">Support on PayPal</a>}
          <a href="https://www.instagram.com/db.casosesquecidos/" target="_blank" rel="noopener">Instagram</a>
          <Link href="/" hrefLang="pt-BR" lang="pt-BR">Versão em português</Link>
        </nav>
        <span className="footer-note">© {new Date().getFullYear()} D. Broch — all rights reserved</span>
      </div>
    </footer>
  )
}

export function StoryCard({ story, priority = false }: { story: Story; priority?: boolean }) {
  const img = story.conto.imagem_url
  return (
    <article className="case-card">
      {img && (
        <Image src={img} alt={`Illustration for the story ${story.titulo}`} width={800} height={350} className="case-card-img"
          sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw" priority={priority} />
      )}
      <span className="case-number">{caseNo(story.conto.numero)}</span>
      <h2>{story.titulo}</h2>
      <p className="case-excerpt">{story.resumo}</p>
      <div className="case-meta">
        <span>{story.tempo_leitura || '— min'}</span>
        <span className="status-tag">Open</span>
      </div>
      <Link className="btn btn-ghost" href={`${EN_BASE}/stories/${story.slug}`}>Read the case</Link>
    </article>
  )
}

export function SupportEn({ paypal }: { paypal?: string }) {
  if (!paypal) return null
  return (
    <section id="support" className="container story-end">
      <span className="eyebrow">Support the author</span>
      <h2>Help keep the cases open</h2>
      <p style={{ color: 'var(--paper-dim)' }}>
        Every story here is free. If one of them kept you up at night, you can buy the author a coffee —
        any amount goes straight into writing the next case.
      </p>
      <div className="story-end-actions">
        <a className="btn btn-primary" href={paypal} target="_blank" rel="noopener">Support on PayPal</a>
      </div>
    </section>
  )
}

export function paypalDe(t: Record<string, string> | null | undefined): string | undefined {
  const u = t?.paypal_url?.trim()
  return u && /^https:\/\/(www\.)?paypal\.(me|com)\//.test(u) ? u : undefined
}
