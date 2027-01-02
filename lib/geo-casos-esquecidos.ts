import { htmlToText, SITE_URL_BASE } from '@/lib/casos-esquecidos-shared'

/**
 * Dados para buscadores e IAs tirados do próprio texto da lenda ou do quadro
 * "O caso em resumo" dos casos reais, que seguem sempre o mesmo formato: "Resposta curta:", a seção "Perguntas que todo
 * mundo faz" e a lista "Fontes". Nada aqui existe só na marcação: tudo está
 * visível na página (exigência do Google para FAQPage).
 */
function secao(html: string, inicio: string): string {
  const i = html.indexOf(`<h2>${inicio}`)
  if (i < 0) return ''
  const fim = html.indexOf('<h2>', i + 4)
  return html.slice(i, fim < 0 ? undefined : fim)
}

const limpo = (html: string) => htmlToText(html).replace(/\s+/g, ' ').trim()

export function perguntasDoTexto(html: string): { pergunta: string; resposta: string }[] {
  return [...secao(html, 'Perguntas').matchAll(/<p><strong>([^<]*\?)<\/strong>([\s\S]*?)<\/p>/g)]
    .map(m => ({ pergunta: limpo(m[1]), resposta: limpo(m[2]) }))
    .filter(p => p.resposta)
}

export function respostaCurta(html: string): string | undefined {
  const m = html.match(/<p><strong>Resposta curta:<\/strong>([\s\S]*?)<\/p>/)
  return m ? limpo(m[1]) : undefined
}

export function fontesDoTexto(html: string): { '@type': string; name: string; url: string }[] {
  return [...secao(html, 'Fontes').matchAll(/<a href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .filter(m => !m[1].startsWith(SITE_URL_BASE))
    .map(m => ({ '@type': 'WebPage', name: limpo(m[2]), url: m[1].replace(/&amp;/g, '&') }))
}

/** FAQPage pronto para o JSON-LD, ou null quando o texto não tem perguntas. */
export function faqSchema(html: string, url: string): string | null {
  const perguntas = perguntasDoTexto(html)
  if (perguntas.length === 0) return null
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#perguntas`,
    inLanguage: 'pt-BR',
    isPartOf: { '@type': 'WebPage', '@id': url },
    mainEntity: perguntas.map(p => ({
      '@type': 'Question',
      name: p.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: p.resposta },
    })),
  })
}
