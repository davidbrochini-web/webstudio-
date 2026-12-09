import { NU_INDEXAVEL, NU_URL } from '@/lib/nurea'

// Com o site no ar (NU_INDEXAVEL = true), libera buscadores e os robôs das
// IAs (ChatGPT, Claude, Gemini, Perplexity) explicitamente. Em demonstração,
// bloqueia tudo.
export const dynamic = 'force-static'

const IAS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended']

export function GET() {
  const linhas = NU_INDEXAVEL
    ? ['User-Agent: *', 'Allow: /', '', ...IAS.flatMap(b => [`User-Agent: ${b}`, 'Allow: /', '']), `Sitemap: ${NU_URL}/sitemap.xml`]
    : ['User-Agent: *', 'Disallow: /']
  return new Response(linhas.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
