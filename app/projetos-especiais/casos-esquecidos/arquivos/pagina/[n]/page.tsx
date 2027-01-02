import type { Metadata } from 'next'
import ArquivosArchive from '@/components/casos-esquecidos/ArquivosArchive'
import { lerPagina, metadataDaPagina } from '@/lib/paginacao-casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

// Vazio de propósito: renderiza no 1º acesso e fica em cache ISR.
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params
  return metadataDaPagina('/arquivos', 'Histórias de Terror Reais', 'Mais casos reais sem explicação, contados pelo Observador: os fatos, as teorias e o que ninguém conseguiu explicar. Grátis, sem cadastro.', n)
}

export default async function Pagina({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params
  return <ArquivosArchive pagina={lerPagina(n)} />
}
