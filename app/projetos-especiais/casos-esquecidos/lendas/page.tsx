import type { Metadata } from 'next'
import LendasArchive from '@/components/casos-esquecidos/LendasArchive'
import { SITE_URL_BASE, ogBase } from '@/lib/casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

const DESC = 'Lendas urbanas e creepypastas explicadas: como cada uma funciona, de onde veio, o que é verdade e o conto de terror do arquivo inspirado nela.'

export const metadata: Metadata = {
  title: 'Lendas Urbanas e Creepypastas Explicadas', // ≤60 c/ template
  description: DESC,
  keywords: ['lendas urbanas', 'lendas urbanas brasileiras', 'creepypasta', 'creepypastas explicadas', 'lendas urbanas de terror', 'origem das lendas urbanas', 'folclore brasileiro'],
  alternates: { canonical: `${SITE_URL_BASE}/lendas` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
  openGraph: {
    ...ogBase('/lendas'),
    title: 'Lendas Urbanas e Creepypastas Explicadas — Casos Esquecidos',
    description: DESC,
    type: 'website',
    images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: 'Lendas urbanas explicadas' }],
  },
}

export default function LendasPage() {
  return <LendasArchive pagina={1} />
}
