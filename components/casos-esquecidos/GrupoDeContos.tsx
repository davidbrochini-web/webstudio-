import { classeDaGrade } from '@/lib/numeros-casos-esquecidos'
import CaseCard from '@/components/casos-esquecidos/CaseCard'
import { porSlugs, type GrupoContos } from '@/lib/listas-casos-esquecidos'
import type { Conto } from '@/lib/casos-esquecidos'

export default function GrupoDeContos({ grupo, contos, prefix, priority = false }: { grupo: GrupoContos; contos: Conto[]; prefix: string; priority?: boolean }) {
  const lista = porSlugs(contos, grupo.slugs)
  if (lista.length === 0) return null
  return (
    <div className="grupo-contos">
      <div className="section-head">
        <h2>{grupo.titulo}</h2>
        <p>{grupo.texto}</p>
      </div>
      <div className={classeDaGrade(lista.length)}>
        {lista.map((c, i) => <CaseCard key={c.id} conto={c} prefix={prefix} priority={priority && i < 3} />)}
      </div>
    </div>
  )
}
