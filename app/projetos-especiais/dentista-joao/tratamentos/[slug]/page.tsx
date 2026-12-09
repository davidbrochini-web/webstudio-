import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createPublicClient } from '@/lib/supabase/public'
import { getSiteEspecial, SITE_URL_BASE, getBasePath } from '@/lib/dentista-joao'
import PageShell from '@/components/dentista-joao/PageShell'
import TextoRico from '@/components/dentista-joao/TextoRico'
import FaqAccordion from '@/components/dentista-joao/FaqAccordion'
import WhatsAppLink from '@/components/dentista-joao/WhatsAppLink'
import { ogPagina, tituloLegivel } from '@/lib/dentista-joao-seo'

// ISR: servida do cache. Salvar no painel revalida na hora
// (editor/actions.ts → revalidatePath(..., 'layout')); 24h é só rede de segurança.
export const revalidate = 86400

// Lista vazia = nenhuma página gerada no build, mas cada slug vira ISR
// na primeira visita (sem isso a rota com [param] renderiza a cada request).
export function generateStaticParams() {
  return []
}

async function getTratamento(siteId: string, slug: string) {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('site_tratamentos')
    .select('titulo, descricao_curta, descricao_completa, beneficios, duracao, indicado_para, imagem_url, alt_text, meta_titulo, meta_descricao, imagem_og')
    .eq('site_id', siteId)
    .eq('slug', slug)
    .eq('publicado', true)
    .is('deleted_at', null)
    .single()
  return data
}

// Palavra que liga cada tratamento às suas perguntas frequentes e aos
// artigos do blog (busca no texto da pergunta/título). Sem coluna nova
// no banco: quem edita o painel só precisa citar o tema na pergunta.
const TEMA: Record<string, string[]> = {
  'protocolo-implante': ['protocolo', 'dentadura'],
  implante: ['implante'],
  'cirurgia-ortognatica': ['ortognática', 'ortognatica'],
  siso: ['siso'],
  atm: ['ATM', 'articulação'],
  'trauma-facial': ['trauma'],
  'patologia-oral': ['patologia', 'lesão'],
}

async function getRelacionados(siteId: string, slug: string) {
  const termos = TEMA[slug]
  if (!termos?.length) return { faq: [], artigos: [] }
  const supabase = createPublicClient()
  const ou = (col: string) => termos.map(t => `${col}.ilike.%${t}%`).join(',')
  const [faq, artigos] = await Promise.all([
    supabase.from('site_faq').select('pergunta, resposta, categoria').eq('site_id', siteId).is('deleted_at', null).or(ou('pergunta')).order('ordem'),
    supabase.from('site_blog_posts').select('slug, titulo, resumo').eq('site_id', siteId).eq('publicado', true).is('deleted_at', null).or(ou('titulo')).order('ordem').limit(3),
  ])
  // "implante" não deve puxar o conteúdo específico de protocolo.
  const semProtocolo = <T extends { pergunta?: string; titulo?: string }>(l: T[]) =>
    slug === 'implante' ? l.filter(x => !/protocolo|dentadura/i.test(x.pergunta ?? x.titulo ?? '')) : l
  return { faq: semProtocolo(faq.data ?? []), artigos: semProtocolo(artigos.data ?? []) }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const site = await getSiteEspecial()
  const tratamento = await getTratamento(site.id, slug)
  if (!tratamento) return {}
  return {
    title: tratamento.meta_titulo ? { absolute: tratamento.meta_titulo } : tituloLegivel(tratamento.titulo),
    description: tratamento.meta_descricao || tratamento.descricao_curta,
    alternates: { canonical: `${SITE_URL_BASE}/tratamentos/${slug}` },
    ...ogPagina(site, {
      path: `/tratamentos/${slug}`,
      titulo: tratamento.meta_titulo || `${tituloLegivel(tratamento.titulo)} — ${site.business_name}`,
      descricao: tratamento.meta_descricao || tratamento.descricao_curta,
      imagem: tratamento.imagem_og || tratamento.imagem_url,
    }),
  }
}

export default async function TratamentoDetalhePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const site = await getSiteEspecial()
  const base = await getBasePath()
  const tratamento = await getTratamento(site.id, slug)
  if (!tratamento) notFound()
  const { faq, artigos } = await getRelacionados(site.id, slug)
  const wa = site.whatsapp
    ? `https://wa.me/${site.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Vi a página de ${tituloLegivel(tratamento.titulo)} no site e gostaria de agendar uma avaliação.`)}`
    : null

  const beneficios: string[] = (tratamento.beneficios ?? '').split('\n').map((b: string) => b.trim()).filter(Boolean)

  // Só a home tinha dados estruturados (Dentist) — páginas de
  // tratamento não tinham nenhum. MedicalProcedure é o tipo correto
  // do schema.org pra esse conteúdo, e linka de volta pro Dentist
  // via performer/location.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalProcedure',
    name: tratamento.titulo,
    description: tratamento.meta_descricao || tratamento.descricao_curta,
    ...(tratamento.duracao && { howPerformed: tratamento.duracao }),
    performer: {
      '@type': 'Dentist',
      name: site.business_name,
      url: SITE_URL_BASE,
      ...(site.telefone && { telephone: site.telefone }),
      ...(site.endereco && { address: site.endereco }),
    },
  }

  return (
    <PageShell site={site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faq.map(f => ({ '@type': 'Question', name: f.pergunta, acceptedAnswer: { '@type': 'Answer', text: f.resposta } })),
            }).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <article className="px-6 py-16 max-w-3xl mx-auto">
        {tratamento.imagem_url && (
          <Image src={tratamento.imagem_url} alt={tratamento.alt_text || tratamento.titulo} width={1200} height={600} sizes="(min-width: 768px) 720px, 100vw" priority className="w-full aspect-[16/8] object-cover rounded-2xl mb-8" />
        )}

        <h1 className="font-display font-extrabold text-3xl text-[var(--dj-secondary)] mb-3">{tratamento.titulo}</h1>

        {/* Chips de info rápida */}
        {(tratamento.duracao || tratamento.indicado_para) && (
          <div className="flex flex-wrap gap-3 mb-6">
            {tratamento.duracao && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dj-primary)] bg-[var(--dj-primary)]/10 px-3 py-1.5 rounded-full">
                ⏱ {tratamento.duracao}
              </span>
            )}
            {tratamento.indicado_para && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dj-secondary)] bg-slate-100 px-3 py-1.5 rounded-full">
                👤 Indicado para {tratamento.indicado_para}
              </span>
            )}
          </div>
        )}

        {/* Texto principal */}
        <TextoRico texto={tratamento.descricao_completa || tratamento.descricao_curta || ''} className="mb-6" />

        {/* Benefícios */}
        {beneficios.length > 0 && (
          <div className="bg-slate-50 rounded-2xl p-6 mb-10">
            <h2 className="font-display font-bold text-lg text-[var(--dj-secondary)] mb-4">Benefícios</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {beneficios.map(b => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <span className="w-5 h-5 rounded-full bg-[var(--dj-primary)]/15 text-[var(--dj-primary)] flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">✓</span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Perguntas frequentes deste tratamento */}
        {faq.length > 0 && (
          <section className="mb-10">
            <h2 className="font-display font-bold text-xl text-[var(--dj-secondary)] mb-4">Perguntas frequentes</h2>
            <FaqAccordion itens={faq} />
          </section>
        )}

        {/* Artigos relacionados */}
        {artigos.length > 0 && (
          <section className="mb-10">
            <h2 className="font-display font-bold text-xl text-[var(--dj-secondary)] mb-4">Para ler sobre o assunto</h2>
            <ul className="grid gap-3">
              {artigos.map(a => (
                <li key={a.slug}>
                  <a href={`${base}/artigos/${a.slug}`} className="block rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                    <span className="font-display font-bold text-[var(--dj-secondary)]">{a.titulo}</span>
                    {a.resumo && <span className="block text-sm text-slate-500 mt-1">{a.resumo}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* CTA final */}
        <div className="text-center pt-6 border-t border-slate-100">
          <p className="text-slate-600 font-semibold mb-1">Agende sua avaliação</p>
          <p className="text-slate-500 text-sm mb-5">O plano de tratamento é definido na consulta, depois do exame clínico e dos exames de imagem.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={`${base}/contato`}
              className="inline-flex justify-center items-center min-h-12 bg-[var(--dj-secondary)] hover:bg-[var(--dj-primary)] text-white font-bold px-6 py-3 rounded-full text-sm transition-colors"
            >
              Marcar consulta
            </a>
            {wa && (
              <WhatsAppLink
                href={wa}
                className="inline-flex justify-center items-center min-h-12 border-2 border-[var(--dj-secondary)] text-[var(--dj-secondary)] font-bold px-6 py-3 rounded-full text-sm"
              >
                Falar pelo WhatsApp
              </WhatsAppLink>
            )}
          </div>
        </div>
      </article>
    </PageShell>
  )
}
