import localFont from 'next/font/local'

// Tipografia própria deste projeto especial (mesmo padrão do casos-esquecidos):
// Fraunces (serif com personalidade de caderno/caligrafia) pro display,
// Manrope pro corpo de texto, JetBrains Mono pras "etiquetas de data"
// (reforça a metáfora de agenda/planner nos rótulos pequenos).
// Fontes auto-hospedadas (arquivos em app/fonts, subset latin, licença OFL).
// Antes vinham do Google Fonts (via next/font), baixadas DURANTE o build —
// isso falhava de forma intermitente no CI e no build local (09/12/2026).
// Mesmas famílias e mesmas variáveis CSS; nada muda no visual.
const fraunces = localFont({
  src: [
    { path: '../../fonts/fraunces-latin-wght-normal.woff2', weight: '100 900', style: 'normal' },
    { path: '../../fonts/fraunces-latin-wght-italic.woff2', weight: '100 900', style: 'italic' },
  ],
  variable: '--font-fraunces',
  display: 'swap',
  fallback: ['georgia', 'serif'],
})
const manrope = localFont({
  src: [{ path: '../../fonts/manrope-latin-wght-normal.woff2', weight: '200 800', style: 'normal' }],
  variable: '--font-manrope',
  display: 'swap',
  fallback: ['system-ui', 'arial'],
})
const mono = localFont({
  src: [{ path: '../../fonts/jetbrains-mono-latin-wght-normal.woff2', weight: '100 800', style: 'normal' }],
  variable: '--font-pa-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'monospace'],
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${fraunces.variable} ${manrope.variable} ${mono.variable}`}>{children}</div>
}
