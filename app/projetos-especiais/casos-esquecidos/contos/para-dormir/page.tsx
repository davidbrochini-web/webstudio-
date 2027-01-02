import type { Metadata } from 'next'
import ParaDormirArchive from '@/components/casos-esquecidos/ParaDormirArchive'
import { SITE_URL_BASE, ogBase } from '@/lib/casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

export const metadata: Metadata = {
  title: 'Contos de Terror para Ler Antes de Dormir', // ≤60 c/ template
  description: 'Contos de terror curtos e atmosféricos, pra ler antes de dormir — sem gore, com aquele desconforto que fica na cabeça depois que a luz apaga.',
  alternates: { canonical: `${SITE_URL_BASE}/contos/para-dormir` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
  openGraph: {
    ...ogBase('/contos/para-dormir'),
    title: 'Contos de Terror para Ler Antes de Dormir — Casos Esquecidos',
    description: 'Histórias curtas e atmosféricas, prontas pra ler no escuro antes de apagar a luz.',
    url: `${SITE_URL_BASE}/contos/para-dormir`,
    type: 'website',
    images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: 'Contos de Terror para Ler Antes de Dormir' }],
  },
}

export default function ContosParaDormirPage() {
  return <ParaDormirArchive pagina={1} />
}
