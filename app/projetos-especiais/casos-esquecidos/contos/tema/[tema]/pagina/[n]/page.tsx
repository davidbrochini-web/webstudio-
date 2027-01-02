import type { Metadata } from 'next'
import TemaArchive from '@/components/casos-esquecidos/TemaArchive'
import { lerPagina, metadataDaPagina } from '@/lib/paginacao-casos-esquecidos'
import { getTema } from '@/lib/temas-casos-esquecidos'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

type Params = { params: Promise<{ tema: string; n: string }> }

// Vazio de propósito: renderiza no 1º acesso e fica em cache ISR.
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { tema: slug, n } = await params
  const tema = getTema(slug)
  return tema ? metadataDaPagina(`/contos/tema/${tema.slug}`, tema.nome, tema.descricao, n) : {}
}

export default async function Pagina({ params }: Params) {
  const { tema, n } = await params
  return <TemaArchive temaSlug={tema} pagina={lerPagina(n)} />
}
