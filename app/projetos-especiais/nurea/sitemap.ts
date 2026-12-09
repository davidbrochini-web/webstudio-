import type { MetadataRoute } from 'next'
import { NU_INDEXAVEL, POSTS, TRATAMENTOS, nuUrl } from '@/lib/nurea'

// Vazio enquanto for demonstração (NU_INDEXAVEL = false).
export default function sitemap(): MetadataRoute.Sitemap {
  if (!NU_INDEXAVEL) return []
  return [
    { url: nuUrl(''), priority: 1, changeFrequency: 'weekly' },
    ...TRATAMENTOS.map(t => ({ url: nuUrl(`/${t.slug}`), priority: 0.9, changeFrequency: 'monthly' as const })),
    { url: nuUrl('/sobre'), priority: 0.7, changeFrequency: 'monthly' },
    { url: nuUrl('/valores'), priority: 0.7, changeFrequency: 'monthly' },
    { url: nuUrl('/contato'), priority: 0.8, changeFrequency: 'monthly' },
    { url: nuUrl('/agendar'), priority: 0.8, changeFrequency: 'monthly' },
    { url: nuUrl('/blog'), priority: 0.8, changeFrequency: 'weekly' },
    ...POSTS.map(p => ({ url: nuUrl(`/blog/${p.slug}`), lastModified: p.data, priority: 0.6, changeFrequency: 'yearly' as const })),
  ]
}
