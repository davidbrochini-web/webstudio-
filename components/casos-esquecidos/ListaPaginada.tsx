import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { classeDaGrade } from '@/lib/numeros-casos-esquecidos'

export const POR_PAGINA = 13

/** Página 1 mora no endereço da própria lista; as outras em /pagina/N. */
function hrefDaPagina(caminho: string, n: number): string {
  return n <= 1 ? caminho : `${caminho}/pagina/${n}`
}

/** Carrega na hora só as imagens dos 3 primeiros cartões de cada página. */
export function temPrioridade(i: number): boolean {
  return i % POR_PAGINA < 3
}

/**
 * Padrão único de listagem do site (David, 02/01/2027): 13 cartões por
 * página e paginação simples embaixo, igual em contos, lendas, casos reais
 * e nas listas por tema. Lista nova usa este componente, sem botão de
 * "abrir mais". Página fora do intervalo é 404.
 */
export default function ListaPaginada({ cartoes, pagina, caminho, nome }: {
  cartoes: ReactNode[]
  pagina: number
  /** Endereço da lista já com o prefixo do site, ex.: `${base}/lendas` */
  caminho: string
  /** Plural do que está listado: casos, lendas, casos reais */
  nome: string
}) {
  const total = Math.max(Math.ceil(cartoes.length / POR_PAGINA), 1)
  if (pagina > total) notFound()
  const daPagina = cartoes.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <>
      <div className={classeDaGrade(daPagina.length)}>{daPagina}</div>
      {total > 1 && (
        <nav className="pagination" aria-label={`Paginação de ${nome}`}>
          <p className="pagination-note">13 {nome} por página. Não foi coincidência.</p>
          <div className="pagination-links">
            {pagina > 1 && (
              <Link href={hrefDaPagina(caminho, pagina - 1)} className="btn btn-ghost">&larr; Anterior</Link>
            )}
            <span className="pagination-status">Página {pagina} de {total}</span>
            {pagina < total && (
              <Link href={hrefDaPagina(caminho, pagina + 1)} className="btn btn-ghost">Próxima &rarr;</Link>
            )}
          </div>
        </nav>
      )}
    </>
  )
}
