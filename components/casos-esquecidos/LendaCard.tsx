import Link from 'next/link'
import Image from 'next/image'
import type { Lenda } from '@/lib/lendas'
import { estimarTempoLeitura } from '@/lib/casos-esquecidos-shared'

export default function LendaCard({ lenda, priority = false, destaque = false }: { lenda: Lenda; priority?: boolean; destaque?: boolean }) {
  return (
    <article className="case-card">
      {lenda.imagem_url && (
        <Image
          src={lenda.imagem_url}
          alt={lenda.imagem_alt || `Ilustração da lenda ${lenda.nome}`}
          width={800}
          height={350}
          className="case-card-img"
          sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw"
          priority={priority}
          fetchPriority={priority ? 'high' : 'auto'}
        />
      )}
      <span className="case-number">{destaque ? 'Em destaque · Lenda urbana' : 'Lenda urbana'}</span>
      <h2>{lenda.nome}</h2>
      <p className="case-excerpt">{lenda.resumo}</p>
      <div className="case-meta">
        <span>{estimarTempoLeitura(lenda.texto_html)}</span>
        <span className="status-tag">Lenda</span>
      </div>
      <Link className="btn btn-ghost" href={`/lendas/${lenda.slug}`}>Entender a lenda</Link>
    </article>
  )
}
