import type { Metadata } from 'next'
import CurtosArchive from '@/components/casos-esquecidos/CurtosArchive'
import { lerPagina, metadataDaPagina } from '@/lib/paginacao-casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

// Vazio de propósito: renderiza no 1º acesso e fica em cache ISR.
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params
  return metadataDaPagina('/contos/curtos', 'Histórias de Terror Curtas', 'Mais histórias de terror curtas para ler online: contos completos, grátis e sem cadastro, para quem quer um susto rápido.', n)
}

export default async function Pagina({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params
  return <CurtosArchive pagina={lerPagina(n)} />
}
