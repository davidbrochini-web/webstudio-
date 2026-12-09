import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

// ── Domínios dos Projetos Especiais: roteamento na BORDA ─────────────
// Antes isso era feito no proxy.ts, que rodava como função em TODA
// requisição de página (inclusive as servidas do cache) — com robô
// batendo o dia inteiro, era a maior fonte de invocações do plano
// Hobby. Rewrites/redirects do next.config viram regras de roteamento
// da própria Vercel (sem função). Corte de CPU, 19/11/2026.
// Fonte de verdade dos domínios continua em lib/domain-map.ts (links);
// se um domínio mudar, atualizar os dois lugares.
const DJ = '/projetos-especiais/dentista-joao'
const CE = '/projetos-especiais/casos-esquecidos'
const HOST_DJ = '(?:www\\.)?drjoaovictorpimenta\\.com\\.br'
const HOST_CE = '(?:www\\.)?casosesquecidos\\.com\\.br'

// Rotas que nunca vão pra dentro do projeto (mesma lista que o proxy
// usava): plataforma (/app, /api, /_next), troca/recuperação de senha
// e o próprio path interno. Paths com "." (arquivos) também ficam de
// fora — os arquivos de SEO têm regra própria logo abaixo.
const NAO_REESCREVE = 'app|api|_next|primeiro-acesso|redefinir-senha|projetos-especiais'
const paginas = (extra = '') =>
  `/:path((?!(?:${NAO_REESCREVE}${extra})(?:/|$))(?!.*\\.).+)`

function rewritesDominios() {
  const porHost = (host: string, base: string, extra = '') => [
    { source: '/', has: [{ type: 'host' as const, value: host }], destination: base },
    { source: paginas(extra), has: [{ type: 'host' as const, value: host }], destination: `${base}/:path` },
  ]
  const arquivos = (host: string, mapa: Record<string, string>) =>
    Object.entries(mapa).map(([arquivo, destino]) => ({
      source: `/${arquivo}`, has: [{ type: 'host' as const, value: host }], destination: destino,
    }))
  return [
    // Arquivos de SEO por domínio (antes: app/robots.ts, sitemap.ts etc.
    // liam o host e rodavam função a cada robô).
    ...arquivos(HOST_DJ, {
      'robots.txt': `${DJ}/robots.txt`,
      'sitemap.xml': `${DJ}/sitemap.xml`,
      // sem feed/llms próprios: 404, pra não vazar a marca Omnidesign
      'feed.xml': `${DJ}/feed.xml`,
      'llms.txt': `${DJ}/llms.txt`,
    }),
    ...arquivos(HOST_CE, {
      'robots.txt': `${CE}/robots.txt`,
      'sitemap.xml': `${CE}/sitemap.xml`,
      'feed.xml': `${CE}/feed.xml`,
      'llms.txt': `${CE}/llms.txt`,
    }),
    ...porHost(HOST_DJ, DJ),
    // Casos Esquecidos não tem login próprio: /login fica no global.
    ...porHost(HOST_CE, CE, '|login'),
  ]
}

function redirectsPathInterno() {
  // Path interno nunca é servido direto: qualquer host → 308 pro domínio
  // canônico (redirects só olham a URL original, então o rewrite acima
  // não cai aqui). Arquivos (icon.svg, feed.xml...) ficam de fora.
  const semArquivo = '/:path((?!.*\\.).*)'
  return [
    { source: CE, destination: 'https://casosesquecidos.com.br/', permanent: true },
    { source: `${CE}${semArquivo}`, destination: 'https://casosesquecidos.com.br/:path', permanent: true },
    { source: DJ, destination: 'https://drjoaovictorpimenta.com.br/', permanent: true },
    { source: `${DJ}${semArquivo}`, destination: 'https://drjoaovictorpimenta.com.br/:path', permanent: true },
  ]
}

const nextConfig: NextConfig = {
  // Skew Protection real: Turbopack (Next 16) NÃO usa content-hash no
  // nome dos chunks (confirmado empiricamente — mudar o conteúdo de um
  // CSS não muda o nome do arquivo gerado). A Vercel cacheia
  // `/_next/static/immutable/` como imutável pra sempre, então sem
  // isso um deploy novo podia nunca chegar no navegador: o edge
  // continuava servindo o JS/CSS do deploy anterior sob o mesmo nome
  // de arquivo (foi exatamente o que aconteceu com o @import de fontes
  // removido no commit 57db6b8 — ficou no ar por >2h depois do deploy
  // "concluído"). `deploymentId` faz o Next anexar `?dpl=<id>` em todo
  // asset, criando uma cache key única por deploy mesmo quando o nome
  // do arquivo não muda.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID,
  async redirects() {
    return redirectsPathInterno()
  },
  async rewrites() {
    // beforeFiles: precisa ganhar das rotas da raiz (/, /login, /robots.txt...)
    return { beforeFiles: rewritesDominios(), afterFiles: [], fallback: [] }
  },
  images: {
    // Desligado em 25/11/2026: o plano Hobby inclui só 5.000
    // transformações/mês e estourou (o otimizador passou a responder 402
    // e as imagens novas quebravam). Com unoptimized o <Image> aponta
    // direto pro arquivo original (Supabase Storage / public/), sem
    // passar pela Vercel. Se migrar pro Pro, dá pra reativar.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'evlrrtwobsegggvykphr.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

// withSentryConfig só faz upload de source maps (pra ver stack trace
// legível, não minificado) quando SENTRY_AUTH_TOKEN existe — sem ele,
// o build funciona normal, só sem essa parte extra. silent evita
// poluir o log de build com avisos do Sentry enquanto o token não
// estiver configurado.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: true,
  widenClientFileUpload: true,
});
