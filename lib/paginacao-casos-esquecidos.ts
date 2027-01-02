import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SITE_URL_BASE, ogBase } from '@/lib/casos-esquecidos'

/** Lê o [n] da rota /pagina/[n]. A página 1 é o endereço da própria lista. */
export function lerPagina(n: string): number {
  if (!/^[1-9]\d*$/.test(n) || n === '1') notFound()
  return Number(n)
}

/** Título, descrição e canonical próprios das páginas 2 em diante. */
export function metadataDaPagina(caminho: string, titulo: string, descricao: string, n: string): Metadata {
  const url = `${caminho}/pagina/${n}`
  return {
    title: { absolute: `${titulo} (Página ${n})` },
    description: descricao,
    alternates: { canonical: `${SITE_URL_BASE}${url}` },
    openGraph: {
      ...ogBase(url),
      type: 'website',
      title: `${titulo} (Página ${n})`,
      description: descricao,
      images: [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630, alt: titulo }],
    },
  }
}
