import type { Metadata } from 'next'
import ArquivosArchive from '@/components/casos-esquecidos/ArquivosArchive'
import { SITE_URL_BASE, ogBase } from '@/lib/casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

const DESC = 'Casos reais sem explicação e mistérios que a polícia não resolveu — Dyatlov, Máscaras de Chumbo, Mary Celeste — contados pelo Observador. Grátis.'

export const metadata: Metadata = {
  // "historias de terror reais" é a busca que mais gera citação no Copilot (Bing, 25/12/2026).
  // absolute: com o template passaria de 60 caracteres.
  title: { absolute: 'Histórias de Terror Reais: Casos Sem Explicação' },
  description: DESC,
  keywords: ['casos reais sem explicação', 'casos reais inexplicáveis', 'mistérios reais não resolvidos', 'casos misteriosos reais', 'mistérios sem solução', 'passo dyatlov', 'máscaras de chumbo', 'mary celeste', 'colônia de roanoke'],
  alternates: { canonical: `${SITE_URL_BASE}/arquivos` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
  openGraph: {
    ...ogBase('/arquivos'),
    title: 'Casos Reais Sem Explicação — Arquivos do Observador',
    description: DESC,
    type: 'website',
    images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: 'Arquivos do Observador' }],
  },
}

export default function ArquivosPage() {
  return <ArquivosArchive pagina={1} />
}
