/**
 * IndexNow — avisa o Bing (e os buscadores que usam o mesmo protocolo:
 * Yandex, Naver, Seznam) que uma URL foi publicada ou alterada, em vez de
 * esperar o robô passar. Motivo (GA4, 90 dias até 18/12/2026): o Bing traz
 * ~3x mais sessões que o Google no Casos Esquecidos, e Yahoo, DuckDuckGo e
 * a busca do ChatGPT usam o índice dele.
 *
 * A chave NÃO é segredo: o protocolo exige que ela fique pública em
 * https://<host>/<chave>.txt (arquivo em public/), é assim que o buscador
 * confirma que quem avisa é o dono do site.
 */
export const INDEXNOW_KEY = '834263aa61b42dd15108905af3f2edba'

/** Envia as URLs (todas do mesmo host). Nunca lança: um aviso que falha não
 *  pode derrubar a revalidação que o chamou. Devolve o status HTTP ou o erro. */
export async function avisarIndexNow(host: string, urls: string[]): Promise<{ ok: boolean; status?: number; erro?: string; enviadas: number }> {
  const urlList = [...new Set(urls)].filter(u => u.startsWith(`https://${host}/`) || u === `https://${host}`)
  if (urlList.length === 0) return { ok: true, enviadas: 0 }
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(8000),
    })
    // 200 = recebido; 202 = recebido, chave ainda sendo validada. Os dois são sucesso.
    return { ok: res.status === 200 || res.status === 202, status: res.status, enviadas: urlList.length }
  } catch (e) {
    return { ok: false, erro: e instanceof Error ? e.message : String(e), enviadas: urlList.length }
  }
}
