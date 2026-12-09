import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { NU, NU_INDEXAVEL, NU_URL, schemaBase } from '@/lib/nurea'
import { Footer, Header, JsonLd } from './_ui'
import './nu-styles.css'

// Fontes auto-hospedadas (app/fonts): Fraunces nos títulos (serifada
// suave, acolhedora) e Manrope no texto (leitura limpa no celular).
const fraunces = localFont({
  src: [
    { path: '../../fonts/fraunces-latin-wght-normal.woff2', weight: '100 900', style: 'normal' },
    { path: '../../fonts/fraunces-latin-wght-italic.woff2', weight: '100 900', style: 'italic' },
  ],
  variable: '--font-fraunces',
  display: 'swap',
  fallback: ['georgia', 'serif'],
})
const manrope = localFont({
  src: [{ path: '../../fonts/manrope-latin-wght-normal.woff2', weight: '200 800', style: 'normal' }],
  variable: '--font-manrope',
  display: 'swap',
  fallback: ['system-ui', 'arial'],
})

const DESC =
  'Daniele Pontes, psicóloga em Mogi das Cruzes (CRP 06/122842). Psicoterapia na abordagem cognitivo-comportamental (TCC) e reabilitação neuropsicológica para adultos e idosos. Presencial, online e em domicílio.'

export const metadata: Metadata = {
  metadataBase: new URL(NU_URL),
  title: {
    default: 'Psicóloga em Mogi das Cruzes — Reabilitação Neuropsicológica e TCC | Daniele Pontes',
    template: '%s | Daniele Pontes — Nurea',
  },
  description: DESC,
  // Demonstração: fora do Google até a profissional aprovar (NU_INDEXAVEL).
  robots: { index: NU_INDEXAVEL, follow: NU_INDEXAVEL },
  alternates: { canonical: '/' },
  authors: [{ name: `${NU.profissional} — ${NU.crp}` }],
  openGraph: {
    siteName: NU.marca,
    locale: 'pt_BR',
    type: 'website',
    url: NU_URL,
    title: 'Daniele Pontes — Psicóloga em Mogi das Cruzes',
    description: DESC,
    images: [{ url: '/nurea/og.jpg', width: 1200, height: 630, alt: 'Daniele Pontes, psicóloga — Nurea' }],
  },
  twitter: { card: 'summary_large_image' },
  keywords: undefined,
}

export const viewport: Viewport = { themeColor: '#FBF8F3' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`nu-site ${fraunces.variable} ${manrope.variable}`}>
      <JsonLd data={schemaBase()} />
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
