import type { Metadata } from 'next'
import LendasArchive from '@/components/casos-esquecidos/LendasArchive'
import { lerPagina, metadataDaPagina } from '@/lib/paginacao-casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

// Vazio de propósito: renderiza no 1º acesso e fica em cache ISR.
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params
  return metadataDaPagina('/lendas', 'Lendas Urbanas e Creepypastas Explicadas', 'Mais lendas urbanas e creepypastas explicadas: como cada uma é contada, de onde veio e o que tem de verdade. Grátis, sem cadastro.', n)
}

export default async function Pagina({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params
  return <LendasArchive pagina={lerPagina(n)} />
}
