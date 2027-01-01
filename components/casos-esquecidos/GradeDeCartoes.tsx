'use client'

import { useState, type ReactNode } from 'react'
import { emBlocosAssustadores, classeDaGrade } from '@/lib/numeros-casos-esquecidos'

/**
 * Lista completa de cartões em blocos de 13, 7 ou 3. O primeiro bloco
 * aparece na hora; os outros abrem no botão. Todos os cartões saem no HTML
 * do servidor (só com `hidden`), então o Google continua vendo cada link.
 */
export default function GradeDeCartoes({ cartoes }: { cartoes: ReactNode[] }) {
  const blocos = emBlocosAssustadores(cartoes)
  const [abertos, setAbertos] = useState(1)

  return (
    <>
      {blocos.map((bloco, i) => (
        <div key={i} className={classeDaGrade(bloco.length)} hidden={i >= abertos}>
          {bloco}
        </div>
      ))}
      {abertos < blocos.length && (
        <div className="abrir-mais">
          <button type="button" className="btn btn-ghost" onClick={() => setAbertos(n => n + 1)}>
            Abrir mais do arquivo
          </button>
        </div>
      )}
    </>
  )
}
