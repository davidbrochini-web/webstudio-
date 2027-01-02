import type { Metadata } from 'next'
import TemaArchive from '@/components/casos-esquecidos/TemaArchive'
import { SITE_URL_BASE, ogBase } from '@/lib/casos-esquecidos'
import { getTema, getAllTemas } from '@/lib/temas-casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

export async function generateStaticParams() {
  return getAllTemas().map(t => ({ tema: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ tema: string }> }): Promise<Metadata> {
  const { tema: temaSlug } = await params
  const tema = getTema(temaSlug)
  if (!tema) return {}
  return {
    title: tema.titleSeo,
    description: tema.descricao,
    alternates: { canonical: `${SITE_URL_BASE}/contos/tema/${tema.slug}` },
    openGraph: {
    ...ogBase(`/contos/tema/${tema.slug}`), type: 'website',
      title: tema.nome,
      description: tema.descricao,
      images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: tema.nome }],
    },
  }
}

export default async function TemaPage({ params }: { params: Promise<{ tema: string }> }) {
  const { tema } = await params
  return <TemaArchive temaSlug={tema} pagina={1} />
}
