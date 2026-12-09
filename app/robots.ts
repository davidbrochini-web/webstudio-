import type { MetadataRoute } from 'next'

// robots.txt da plataforma (omnidesign.com.br). Os domínios dos Projetos
// Especiais recebem o robots próprio via rewrite na borda (next.config.ts →
// app/projetos-especiais/<projeto>/robots.txt), então aqui não se lê o
// host: arquivo estático, sem função a cada robô (corte de CPU, 19/11/2026).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/app', '/login', '/demo/entrar'],
    },
    sitemap: 'https://omnidesign.com.br/sitemap.xml',
  }
}
