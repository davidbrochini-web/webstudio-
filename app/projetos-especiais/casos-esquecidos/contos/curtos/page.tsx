import type { Metadata } from 'next'
import CurtosArchive from '@/components/casos-esquecidos/CurtosArchive'
import { SITE_URL_BASE, ogBase } from '@/lib/casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

const LIMITE_MINUTOS = 8

export const metadata: Metadata = {
  // 15/12: buscas "histórias de terror curtas para ler" (18+9 impressões) caíam na home.
  title: { absolute: 'Histórias de Terror Curtas para Ler Online Grátis' },
  description: `Histórias de terror curtas para ler online: contos completos de até ${LIMITE_MINUTOS} minutos, grátis e sem cadastro — pra quem quer um susto rápido.`,
  alternates: { canonical: `${SITE_URL_BASE}/contos/curtos` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
  openGraph: {
    ...ogBase('/contos/curtos'),
    title: 'Contos de Terror Curtos — Casos Esquecidos',
    description: `Histórias de terror completas em até ${LIMITE_MINUTOS} minutos de leitura. Grátis, sem cadastro.`,
    url: `${SITE_URL_BASE}/contos/curtos`,
    type: 'website',
    images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: 'Contos de Terror Curtos' }],
  },
}

export default function ContosCurtosPage() {
  return <CurtosArchive pagina={1} />
}
