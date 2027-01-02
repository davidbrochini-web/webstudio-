import type { Metadata } from 'next'
import ParaDormirArchive from '@/components/casos-esquecidos/ParaDormirArchive'
import { lerPagina, metadataDaPagina } from '@/lib/paginacao-casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

// Vazio de propósito: renderiza no 1º acesso e fica em cache ISR.
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params
  return metadataDaPagina('/contos/para-dormir', 'Contos de Terror para Ler Antes de Dormir', 'Mais contos de terror curtos e atmosféricos para ler antes de dormir, sem gore e com aquele desconforto que fica.', n)
}

export default async function Pagina({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params
  return <ParaDormirArchive pagina={lerPagina(n)} />
}
