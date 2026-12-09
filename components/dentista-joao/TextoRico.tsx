// Renderiza o texto puro salvo no painel (tratamentos e artigos) com
// estrutura de verdade para leitura e SEO, sem exigir Markdown de quem
// edita:
//   - blocos separados por linha em branco;
//   - bloco de uma linha só, curto e sem ponto final  -> <h2>;
//   - linhas começando com "- " ou "• "              -> lista;
//   - o resto                                          -> parágrafo.
// Antes o texto ia inteiro num <div whitespace-pre-wrap>: os "títulos"
// eram só linhas soltas, sem <h2>, e o Google não via a estrutura.

function ehTitulo(bloco: string) {
  const t = bloco.trim()
  return !t.includes('\n') && t.length > 0 && t.length <= 90 && !/[.!:;,]$/.test(t)
}

export default function TextoRico({ texto, className = '' }: { texto: string; className?: string }) {
  const blocos = texto.replace(/\r/g, '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean)
  return (
    <div className={`text-[15px] text-slate-600 leading-[1.8] ${className}`}>
      {blocos.map((b, i) => {
        const linhas = b.split('\n').map(l => l.trim()).filter(Boolean)
        if (linhas.length > 0 && linhas.every(l => /^[-•]\s+/.test(l))) {
          return (
            <ul key={i} className="my-5 grid gap-2.5">
              {linhas.map(l => (
                <li key={l} className="flex items-start gap-2.5">
                  <span className="mt-[0.6em] w-1.5 h-1.5 rounded-full bg-[var(--dj-primary)] flex-shrink-0" aria-hidden="true" />
                  <span>{l.replace(/^[-•]\s+/, '')}</span>
                </li>
              ))}
            </ul>
          )
        }
        if (i > 0 && ehTitulo(b)) {
          return <h2 key={i} className="font-display font-bold text-xl text-[var(--dj-secondary)] mt-10 mb-3">{b}</h2>
        }
        return <p key={i} className="mb-5 whitespace-pre-line">{b}</p>
      })}
    </div>
  )
}
