import Image from 'next/image'
import type { Metadata } from 'next'
import { createPublicClient } from '@/lib/supabase/public'
import { getSiteEspecial, SITE_URL_BASE, getBasePath } from '@/lib/dentista-joao'
import PageShell from '@/components/dentista-joao/PageShell'
import PageBanner from '@/components/dentista-joao/PageBanner'
import SecaoOcultaAviso from '@/components/dentista-joao/SecaoOcultaAviso'
import { ogPagina, tituloLegivel } from '@/lib/dentista-joao-seo'

// ISR: servida do cache. Salvar no painel revalida na hora
// (editor/actions.ts → revalidatePath(..., 'layout')); 24h é só rede de segurança.
export const revalidate = 86400

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  return {
    title: 'Equipe',
    description: `Conheça a equipe da ${site.business_name}: formação, especialidades e experiência de quem vai cuidar do seu sorriso.`,
    alternates: { canonical: `${SITE_URL_BASE}/equipe` },
    ...ogPagina(site, { path: '/equipe', titulo: `Equipe — ${site.business_name}` }),
  }
}

export default async function EquipePage() {
  const site = await getSiteEspecial()
  const base = await getBasePath()

  if (!site.secao_equipe_visivel) {
    return (
      <PageShell site={site}>
        <PageBanner title="Equipe" imageUrl={site.hero_imagem_url} base={base} />
        <SecaoOcultaAviso />
      </PageShell>
    )
  }
  const supabase = createPublicClient()

  const { data: equipe } = await supabase
    .from('site_equipe')
    .select('nome, foto_url, alt_text, formacao, especialidade, bio')
    .eq('site_id', site.id)
    .is('deleted_at', null)
    .order('ordem')

  return (
    <PageShell site={site}>
      <PageBanner title="Equipe" imageUrl={site.hero_imagem_url} base={base} />
      <section className="px-6 py-16 max-w-5xl mx-auto">
        {!equipe?.length ? (
          <p className="text-slate-500">Equipe a cadastrar.</p>
        ) : (
          <div className="flex flex-col gap-12">
            {equipe.map(p => (
              <div key={p.nome} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-6 items-start">
                {p.foto_url ? (
                  <Image src={p.foto_url} alt={p.alt_text || p.nome} width={320} height={320} sizes="160px" className="w-40 h-40 rounded-full object-cover mx-auto sm:mx-0" />
                ) : (
                  <div className="w-40 h-40 rounded-full bg-slate-100 mx-auto sm:mx-0 flex items-center justify-center text-4xl text-slate-300">👤</div>
                )}
                <div className="text-center sm:text-left">
                  <h2 className="font-display font-bold text-xl text-[var(--dj-secondary)]">{p.nome}</h2>
                  {p.especialidade && <p className="text-sm text-[var(--dj-primary)] font-semibold mt-0.5">{p.especialidade}</p>}
                  {p.formacao && <p className="text-sm text-slate-500 mt-1">{p.formacao}</p>}
                  {p.bio && <p className="text-sm text-slate-600 leading-relaxed mt-3">{p.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  )
}
