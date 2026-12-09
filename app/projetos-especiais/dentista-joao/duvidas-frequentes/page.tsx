import type { Metadata } from 'next'
import { createPublicClient } from '@/lib/supabase/public'
import { getSiteEspecial, SITE_URL_BASE, getBasePath } from '@/lib/dentista-joao'
import PageShell from '@/components/dentista-joao/PageShell'
import PageBanner from '@/components/dentista-joao/PageBanner'
import SecaoOcultaAviso from '@/components/dentista-joao/SecaoOcultaAviso'
import Reveal from '@/components/dentista-joao/Reveal'
import FaqAccordion from '@/components/dentista-joao/FaqAccordion'
import { ogPagina, tituloLegivel } from '@/lib/dentista-joao-seo'

// ISR: servida do cache. Salvar no painel revalida na hora
// (editor/actions.ts → revalidatePath(..., 'layout')); 24h é só rede de segurança.
export const revalidate = 86400

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  const description = 'Tire suas dúvidas sobre tratamentos, agendamento e cuidados odontológicos.'
  return {
    title: 'Dúvidas Frequentes',
    description,
    alternates: { canonical: `${SITE_URL_BASE}/duvidas-frequentes` },
    ...ogPagina(site, { path: '/duvidas-frequentes', titulo: `Dúvidas Frequentes — ${site.business_name}`, descricao: description }),
  }
}

export default async function DuvidasFrequentesPage() {
  const site = await getSiteEspecial()
  const base = await getBasePath()

  if (!site.secao_faq_visivel) {
    return (
      <PageShell site={site}>
        <PageBanner title="Dúvidas Frequentes" imageUrl={site.hero_imagem_url} base={base} />
        <SecaoOcultaAviso />
      </PageShell>
    )
  }
  const supabase = createPublicClient()

  const { data: faq } = await supabase
    .from('site_faq')
    .select('pergunta, resposta, categoria')
    .eq('site_id', site.id)
    .is('deleted_at', null)
    .order('ordem')

  const porCategoria = new Map<string, { pergunta: string; resposta: string; categoria?: string | null }[]>()
  ;(faq ?? []).forEach(f => {
    const cat = f.categoria || 'Geral'
    if (!porCategoria.has(cat)) porCategoria.set(cat, [])
    porCategoria.get(cat)!.push(f)
  })

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (faq ?? []).map(f => ({
      '@type': 'Question',
      name: f.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: f.resposta },
    })),
  }

  return (
    <PageShell site={site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageBanner title="Dúvidas Frequentes" imageUrl={site.hero_imagem_url} base={base} />

      {!faq?.length ? (
        <p className="text-center text-slate-500 py-16">Nenhuma dúvida cadastrada ainda.</p>
      ) : (
        <section className="px-4 sm:px-6 py-12 max-w-3xl mx-auto">
          {[...porCategoria.entries()].map(([categoria, itens]) => (
            <div key={categoria} className="mb-10">
              {porCategoria.size > 1 && (
                <Reveal>
                  <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--dj-primary)] mb-4">{categoria}</h2>
                </Reveal>
              )}
              <Reveal>
                <FaqAccordion itens={itens} />
              </Reveal>
            </div>
          ))}
        </section>
      )}
    </PageShell>
  )
}
