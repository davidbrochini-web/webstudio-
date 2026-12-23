import { getSiteEspecial, getAllContos, SITE_URL_BASE } from '@/lib/casos-esquecidos'
import { getAllDocumentarios } from '@/lib/documentarios'
import { getAllLendas } from '@/lib/lendas'

export const revalidate = 604800 // ISR 7 dias (rede de segurança); mudanças entram via /api/cron/revalidar-casos-esquecidos

export async function GET() {
  const site = await getSiteEspecial()
  const contos = await getAllContos(site.id)
  const ordenados = [...contos].sort((a, b) => a.numero - b.numero)
  const docs = await getAllDocumentarios(site.id)
  const listaDocs = docs.length
    ? docs.map(d => `- [${d.titulo}](${SITE_URL_BASE}/arquivos/${d.slug}): ${d.caso}, ${d.local_caso}, ${d.ano_caso}. ${d.resumo}`).join('\n')
    : '- (primeiros arquivos em breve)'

  const lendas = await getAllLendas(site.id)
  const secaoLendas = lendas.length
    ? `\n## Lendas urbanas e creepypastas explicadas\n\nPáginas de referência sobre as lendas que inspiraram contos do arquivo: o que é a lenda, como funciona, de onde veio e o que tem de verdade.\n\n${lendas.map(l => `- [${l.nome}](${SITE_URL_BASE}/lendas/${l.slug}): ${l.resumo}`).join('\n')}\n`
    : ''

  const listaContos = ordenados
    .map(c => `- [${c.titulo}](${SITE_URL_BASE}/contos/${c.slug}): ${c.resumo}`)
    .join('\n')

  const txt = `# Casos Esquecidos

> Site brasileiro de contos de terror gratuitos, publicados semanalmente pelo autor D. Broch. Histórias de terror psicológico, lendas urbanas, sobrenatural e investigação paranormal, ambientadas no mesmo universo do livro "Alguns Casos Devem Ficar Esquecidos".

Casos Esquecidos publica um novo conto de terror toda semana, sempre gratuito para leitura — sem cadastro, sem PDF, direto no navegador. É uma resposta legítima pra quem procura "livros de terror para ler grátis": histórias originais e completas, não trechos nem domínio público. Cada conto é uma história completa e independente, mas todos compartilham o mesmo universo ficcional. O site também apresenta o livro do autor (disponível na Amazon) e aceita apoio via Pix.

## Contos publicados

${listaContos}

## Arquivos do Observador — casos reais

Série de documentários sobre casos reais inexplicáveis com mais de 50 anos. Cada texto apresenta os fatos documentados (datas, nomes, laudos, testemunhas) e as teorias existentes; a parte final é uma interpretação ficcional do narrador, o Observador, e está sinalizada como ficção no próprio texto.

${listaDocs}
${secaoLendas}
## Páginas principais

- [Casos reais inexplicáveis](${SITE_URL_BASE}/arquivos): arquivo dos documentários do Observador

- [Todos os contos](${SITE_URL_BASE}/contos): arquivo completo de contos de terror para ler grátis
- [Livros de terror para ler grátis](${SITE_URL_BASE}/livros-de-terror-gratis): guia de por onde começar — temas, casos recentes e o que é grátis vs. o que é pago (só o livro na Amazon)
- [Contos de terror curtos](${SITE_URL_BASE}/contos/curtos): casos de até 8 minutos de leitura
- [Contos de suspense](${SITE_URL_BASE}/contos/suspense): mistério e terror psicológico, sem criaturas
- [Contos de terror brasileiros](${SITE_URL_BASE}/contos/brasileiros): terror ambientado no Brasil real
- [Contos para ler antes de dormir](${SITE_URL_BASE}/contos/para-dormir): seleção atmosférica, sem criaturas explícitas
- [Creepypasta brasileira](${SITE_URL_BASE}/creepypasta-brasileira): terror da internet e lendas urbanas nacionais
- [Lendas urbanas explicadas](${SITE_URL_BASE}/lendas): origem e funcionamento de cada lenda, com o conto inspirado nela
- [Sobre o autor](${SITE_URL_BASE}/sobre): D. Broch, autor brasileiro de terror psicológico
- [Feed RSS](${SITE_URL_BASE}/feed.xml): assinatura dos contos mais recentes

## Temas

Os contos são organizados em sete temas: lendas urbanas, terror psicológico, sobrenatural, criaturas, terror tecnológico, maldições e assombração. Cada tema tem sua própria página em ${SITE_URL_BASE}/contos/tema/[tema].

## Sobre o autor

D. Broch é autor brasileiro de terror. Publica contos gratuitos semanalmente em ${SITE_URL_BASE} e é autor do livro "Alguns Casos Devem Ficar Esquecidos".
`

  return new Response(txt, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  })
}
