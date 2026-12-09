import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { getSiteEspecial, SITE_URL_BASE } from '@/lib/localdesk'
import './ld-styles.css'

// Fontes auto-hospedadas (arquivos em app/fonts, subset latin, licença OFL).
// Antes vinham do Google Fonts (via next/font), baixadas DURANTE o build —
// isso falhava de forma intermitente no CI e no build local (09/12/2026).
// Mesmas famílias e mesmas variáveis CSS; nada muda no visual.
const plexSans = localFont({ src: [{ path: '../../fonts/ibm-plex-sans-latin-wght-normal.woff2', weight: '100 700', style: 'normal' }], variable: '--font-plex', display: 'swap', fallback: ['system-ui', 'arial'] })
const plexMono = localFont({ src: [{ path: '../../fonts/ibm-plex-mono-latin-400-normal.woff2', weight: '400', style: 'normal' }, { path: '../../fonts/ibm-plex-mono-latin-500-normal.woff2', weight: '500', style: 'normal' }], variable: '--font-plex-mono', display: 'swap', fallback: ['ui-monospace', 'monospace'] })

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  return {
    metadataBase: new URL(SITE_URL_BASE),
    title: {
      default: `${site.business_name} — Suporte Técnico e Manutenção de Computadores`,
      template: `%s | ${site.business_name}`,
    },
    description: site.tagline ?? undefined,
    // Verificação do Google Search Console — só entra quando a env
    // NEXT_PUBLIC_GSC_VERIFICATION_LOCALDESK existir na Vercel (mesmo
    // padrão do GA4: um token por domínio, nunca o token global da
    // Omnidesign, senão o GSC nunca conseguiria confirmar a
    // propriedade do domínio certo).
    verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION_LOCALDESK
      ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION_LOCALDESK }
      : undefined,
    robots: { index: site.seo_indexavel, follow: site.seo_indexavel },
    alternates: { canonical: SITE_URL_BASE },
    openGraph: {
      siteName: site.business_name,
      locale: 'pt_BR',
      type: 'website',
      ...(site.hero_imagem_url ? { images: [site.hero_imagem_url] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: site.business_name,
      ...(site.tagline ? { description: site.tagline } : {}),
    },
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ld-site ${plexSans.variable} ${plexMono.variable}`}>
      {children}
    </div>
  )
}
