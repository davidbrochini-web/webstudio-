import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { getSiteEspecial, SITE_URL_BASE } from '@/lib/casos-esquecidos'
import './ce-styles.css'

// Fontes auto-hospedadas (arquivos em app/fonts, subset latin, licença OFL).
// Antes vinham do Google Fonts (via next/font), baixadas DURANTE o build —
// isso falhava de forma intermitente no CI e no build local (09/12/2026).
// Mesmas famílias e mesmas variáveis CSS; nada muda no visual.
const cinzel = localFont({ src: [{ path: '../../fonts/cinzel-latin-wght-normal.woff2', weight: '400 900', style: 'normal' }], variable: '--font-cinzel', display: 'optional', fallback: ['georgia', 'serif'] })
const garamond = localFont({ src: [{ path: '../../fonts/eb-garamond-latin-wght-normal.woff2', weight: '400 800', style: 'normal' }, { path: '../../fonts/eb-garamond-latin-wght-italic.woff2', weight: '400 800', style: 'italic' }], variable: '--font-garamond', display: 'swap', fallback: ['georgia', 'serif'] })
const mono = localFont({ src: [{ path: '../../fonts/jetbrains-mono-latin-wght-normal.woff2', weight: '100 800', style: 'normal' }], variable: '--font-mono-var', display: 'swap', fallback: ['ui-monospace', 'monospace'] })

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  return {
    metadataBase: new URL(SITE_URL_BASE),
    title: { default: 'Casos Esquecidos — Contos e Livros de Terror | D. Broch', template: '%s | Casos Esquecidos' },
    description: 'Contos e livros de terror para ler grátis, publicados toda semana por D. Broch: terror psicológico, lendas urbanas e investigação paranormal. Sem cadastro.',
    keywords: [
      'contos de terror', 'histórias de terror', 'terror psicológico', 'contos de terror grátis',
      'livros de terror para ler grátis', 'livro de terror grátis online', 'histórias de terror para ler',
      'lendas urbanas', 'investigação paranormal', 'D. Broch', 'livro de terror brasileiro',
    ],
    // Verificação do Google Search Console — mesmo padrão do GA4: um
    // token por domínio, nunca o global da Omnidesign.
    // Bing Webmaster Tools (18/12): o Bing traz ~3x mais sessões que o Google
    // (GA4, 90 dias) e alimenta Yahoo, DuckDuckGo e a busca do ChatGPT. O
    // código é público (sai no <head>) e não pode ser removido depois de
    // verificado, por isso fica fixo aqui em vez de env var.
    verification: {
      ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION_CASOS_ESQUECIDOS
        ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION_CASOS_ESQUECIDOS }
        : {}),
      other: { 'msvalidate.01': '2E7FE81FDFD766253CF791C0A9E83A9E' },
    },
    robots: { index: site.seo_indexavel, follow: site.seo_indexavel },
    alternates: {
      canonical: SITE_URL_BASE,
      types: { 'application/rss+xml': `${SITE_URL_BASE}/feed.xml` },
    },
    openGraph: {
      url: SITE_URL_BASE,
      siteName: 'Casos Esquecidos',
      locale: 'pt_BR',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      // Sem title/description aqui de propósito: o merge de metadata é raso,
      // e páginas que não redeclaram `twitter` herdavam este título genérico.
      // Sem eles, o X/Twitter cai no og:title/og:description de cada página.
      images: [`${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`],
    },
  }
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const site = await getSiteEspecial()
  // 19/09: `paleta_muted` no banco tinha o valor antigo (#6f6858, que
  // reprova contraste AA) mesmo depois do fix no CSS — porque esta
  // paleta customizada por site SOBRESCREVE a variável via inline
  // style (maior especificidade que qualquer regra de classe). Corrigi
  // o valor direto no banco (SELECT/UPDATE, ver Doc IA), mas como foi
  // SQL direto e não pela Server Action de `cores/actions.ts`, o
  // `updateTag(CACHE_TAG_CONTOS)` que dispara invalidação imediata não
  // rodou — esse deploy é o teste de se um deploy novo também limpa o
  // Data Cache (unstable_cache) ou se só o TTL de 1h resolve.
  const t = site.textos_customizados ?? {}

  // Paleta customizável (aba Cores no painel) — mesmo mecanismo do
  // dentista-joao/colegio-elite (CSS vars sobrescritas por inline
  // style), só que guardada em textos_customizados em vez de colunas
  // dedicadas: a paleta gótica daqui tem ~10 tokens (não um par
  // primária/secundária), e textos_customizados já existe pra isso —
  // sem migration nova. Defaults = os mesmos hex fixos que já
  // existiam no :root do ce-styles.css.
  const paletaStyle: React.CSSProperties = {
    '--bg': t.paleta_bg || '#0b0a08',
    '--bg-panel': t.paleta_bg_panel || '#15120e',
    '--bg-panel-2': t.paleta_bg_panel_2 || '#1c1812',
    '--line': t.paleta_line || '#322c22',
    '--gold': t.paleta_gold || '#cdb077',
    '--gold-dim': t.paleta_gold_dim || '#8f7c54',
    '--blood': t.paleta_blood || '#9c2b2b',
    '--blood-bright': t.paleta_blood_bright || '#c43a3a',
    '--paper': t.paleta_paper || '#e8dfc8',
    '--paper-dim': t.paleta_paper_dim || '#b7ad94',
    '--muted': t.paleta_muted || '#6f6858',
  } as React.CSSProperties

  return (
    <div className={`ce-site ${cinzel.variable} ${garamond.variable} ${mono.variable}`} style={paletaStyle}>
      {children}
    </div>
  )
}
