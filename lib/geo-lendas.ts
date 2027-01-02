import { htmlToText, SITE_URL_BASE } from '@/lib/casos-esquecidos-shared'

/**
 * Dados para buscadores e IAs tirados do próprio texto da lenda, que segue
 * sempre o mesmo formato: "Resposta curta:", a seção "Perguntas que todo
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

export function perguntasDaLenda(html: string): { pergunta: string; resposta: string }[] {
  return [...secao(html, 'Perguntas').matchAll(/<p><strong>([^<]*\?)<\/strong>([\s\S]*?)<\/p>/g)]
    .map(m => ({ pergunta: limpo(m[1]), resposta: limpo(m[2]) }))
    .filter(p => p.resposta)
}

export function respostaCurta(html: string): string | undefined {
  const m = html.match(/<p><strong>Resposta curta:<\/strong>([\s\S]*?)<\/p>/)
  return m ? limpo(m[1]) : undefined
}

export function fontesDaLenda(html: string): { '@type': string; name: string; url: string }[] {
  return [...secao(html, 'Fontes').matchAll(/<a href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .filter(m => !m[1].startsWith(SITE_URL_BASE))
    .map(m => ({ '@type': 'WebPage', name: limpo(m[2]), url: m[1].replace(/&amp;/g, '&') }))
}
