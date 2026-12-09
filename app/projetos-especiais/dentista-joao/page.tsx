import Image from 'next/image'
import type { Metadata } from 'next'
import Link from 'next/link'
import { createPublicClient } from '@/lib/supabase/public'
import { getSiteEspecial, SITE_URL_BASE, getBasePath } from '@/lib/dentista-joao'
import { texto } from '@/lib/textos-customizados'
import PageShell from '@/components/dentista-joao/PageShell'
import HeroCarousel, { type CarouselSlide } from '@/components/dentista-joao/HeroCarousel'
import Reveal from '@/components/dentista-joao/Reveal'
import WaveDivider from '@/components/dentista-joao/WaveDivider'
import FaqAccordion from '@/components/dentista-joao/FaqAccordion'
import { ogPagina, tituloLegivel } from '@/lib/dentista-joao-seo'

// ISR: servida do cache. Salvar no painel revalida na hora
// (editor/actions.ts → revalidatePath(..., 'layout')); 24h é só rede de segurança.
export const revalidate = 86400

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteEspecial()
  return {
    // Nome sozinho no <title> não carrega nenhum termo que o paciente
    // busca — especialidade + bairro são o que aparece no Google.
    title: { absolute: `${site.business_name} | Bucomaxilofacial em Tucuruvi, SP` },
    description: site.seo_descricao || site.tagline || undefined,
    alternates: { canonical: SITE_URL_BASE },
    ...ogPagina(site, { path: '', titulo: `${site.business_name} | Bucomaxilofacial em Tucuruvi, SP`, descricao: site.seo_descricao || site.tagline }),
  }
}

export default async function HomePage() {
  const site = await getSiteEspecial()
  const base = await getBasePath()
  const supabase = createPublicClient()

  const [{ data: tratamentosRaw }, { data: faqPreviaRaw }, { data: cursosRaw }, { data: artigosRaw }, { data: depoimentosRaw }, { data: fotos }] = await Promise.all([
    supabase.from('site_tratamentos').select('slug, titulo, descricao_curta, imagem_url').eq('site_id', site.id).eq('publicado', true).is('deleted_at', null).order('ordem').limit(6),
    supabase.from('site_faq').select('pergunta, resposta').eq('site_id', site.id).is('deleted_at', null).order('ordem').limit(3),
    supabase.from('site_cursos_eventos').select('slug, titulo, descricao, imagem_url').eq('site_id', site.id).eq('publicado', true).is('deleted_at', null).order('ordem').limit(3),
    supabase.from('site_blog_posts').select('slug, titulo, resumo, capa_url').eq('site_id', site.id).eq('publicado', true).is('deleted_at', null).order('ordem').limit(3),
    supabase.from('site_depoimentos').select('nome, cargo_ou_contexto, texto, nota, foto_url, alt_text').eq('site_id', site.id).eq('publicado', true).is('deleted_at', null).order('ordem'),
    supabase.from('site_fotos').select('url').eq('site_id', site.id).is('deleted_at', null).order('ordem').limit(1),
  ])

  // Seção marcada como oculta no painel (VisibilidadeSecaoToggle) some da
  // Home também — os dados continuam no banco, só a prévia não aparece.
  const tratamentos = site.secao_tratamentos_visivel ? tratamentosRaw : []
  const faqPrevia = site.secao_faq_visivel ? faqPreviaRaw : []
  const cursos = site.secao_cursos_visivel ? cursosRaw : []
  const artigos = site.secao_artigos_visivel ? artigosRaw : []
  const depoimentos = site.secao_depoimentos_visivel ? depoimentosRaw : []

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: site.business_name,
    url: SITE_URL_BASE,
    ...(site.tagline && { description: site.tagline }),
    ...(site.hero_imagem_url && { image: site.hero_imagem_url }),
    ...(site.telefone && { telephone: site.telefone }),
    ...(site.endereco && { address: site.endereco }),
    ...(site.instagram_handle && {
      sameAs: [`https://instagram.com/${site.instagram_handle.replace('@', '')}`],
    }),
    // Depoimentos publicados viram Review + aggregateRating no schema —
    // habilita rich snippet de avaliação nos resultados do Google.
    // Só entra se tiver pelo menos 1 depoimento publicado (schema com
    // array vazio é inválido/inútil).
    ...(depoimentos && depoimentos.length > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: (depoimentos.reduce((soma, d) => soma + d.nota, 0) / depoimentos.length).toFixed(1),
        reviewCount: depoimentos.length,
      },
      review: depoimentos.map(d => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: d.nome },
        reviewRating: { '@type': 'Rating', ratingValue: d.nota, bestRating: 5 },
        reviewBody: d.texto,
      })),
    }),
  }

  // Fallback pro slide principal: se o cliente remover a foto do banner
  // pelo Editor (EditableImage > Remover), o site não pode ficar sem
  // nenhuma imagem no hero — mesma foto padrão usada como placeholder
  // no preview do Editor (HeroSectionEditor), pra ficar consistente.
  const HERO_FALLBACK = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&q=60'

  const slides: CarouselSlide[] = [
    {
      titulo: site.hero_title ?? site.business_name,
      subtitulo: site.hero_sub || '',
      imagem_url: site.hero_imagem_url || HERO_FALLBACK,
      ctaLabel: texto(site.textos_customizados, 'nav_cta', 'Marcar consulta'),
      ctaHref: `${base}/contato`,
    },
    ...(tratamentos ?? []).slice(0, 2).map((t): CarouselSlide => ({
      titulo: t.titulo,
      subtitulo: t.descricao_curta,
      imagem_url: t.imagem_url,
      ctaLabel: 'Saiba Mais',
      ctaHref: `${base}/tratamentos/${t.slug}`,
    })),
  ]

  return (
    <PageShell site={site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Carrossel hero */}
      <HeroCarousel slides={slides} />

      {/* Faixa de números/credenciais — imediatamente após o hero, mesmo
          padrão de clínicas de referência pra transmitir confiança rápido.
          Textos editáveis via sites.textos_customizados (chaves home_stat1..4) */}
      <div className="bg-[var(--dj-secondary)] px-5 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 text-center text-white">
          {[
            { chave: 'home_stat1', numero: '10+', label: 'Anos de experiência' },
            { chave: 'home_stat2', numero: '6',   label: 'Especialidades' },
            { chave: 'home_stat3', numero: '100%', label: 'Dedicação ao paciente' },
            { chave: 'home_stat4', numero: '5★',  label: 'Atendimento humanizado' },
          ].map(stat => (
            <div key={stat.chave}>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--dj-primary)]">
                {texto(site.textos_customizados, `${stat.chave}_numero`, stat.numero)}
              </p>
              <p className="text-xs sm:text-sm text-white/60 mt-1 leading-snug">
                {texto(site.textos_customizados, `${stat.chave}_label`, stat.label)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bem-vindo */}
      {fotos?.[0] && (
        <section className="px-6 py-16 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <Reveal>
            <Image src={fotos[0].url} alt={`Consultório ${site.business_name}`} width={800} height={600} sizes="(min-width: 768px) 480px, 100vw" className="w-full aspect-[4/3] object-cover rounded-2xl border-4 border-[var(--dj-primary)]/20 shadow-lg" />
          </Reveal>
          <Reveal delay={150}>
            <h2 className="font-display font-bold text-2xl text-slate-400 mb-1">Bem-vindo à</h2>
            <p className="font-display font-extrabold text-3xl text-[var(--dj-secondary)] mb-4">{site.business_name}</p>
            <p className="text-slate-500 leading-relaxed mb-6">
              {site.tagline || 'Conheça nossa filosofia de trabalho e nossa infraestrutura completa.'}
            </p>
            <Link href={`${base}/a-clinica`} className="inline-block bg-[var(--dj-secondary)] text-white font-bold px-6 py-3 rounded-xl hover:bg-[var(--dj-primary)] transition-colors">
              Conheça a Clínica
            </Link>
          </Reveal>
        </section>
      )}

      {/* Áreas de Atuação — seção com ondas */}
      {!!tratamentos?.length && (
        <>
          <WaveDivider fill="var(--dj-primary)" bg="white" />
          <section className="px-6 py-16 bg-[var(--dj-primary)]">
            <div className="max-w-5xl mx-auto">
              <Reveal>
                <h2 className="font-display font-extrabold text-2xl text-white text-center mb-2">
                  {texto(site.textos_customizados, 'home_areas_titulo', 'Áreas de Atuação')}
                </h2>
                <p className="text-center text-white/80 text-sm mb-10">
                  {texto(site.textos_customizados, 'home_areas_subtitulo', 'Trabalhamos com inovação, dedicação e tecnologia para garantir o melhor tratamento aos nossos pacientes.')}
                </p>
              </Reveal>
              {/* Grade estilo revista — imagem full com overlay e título sobreposto */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {tratamentos.map((t, i) => (
                  <Reveal key={t.slug} delay={i * 70}
                    className={i === 0 ? 'col-span-2 sm:col-span-1' : ''}
                  >
                    <Link
                      href={`${base}/tratamentos/${t.slug}`}
                      className="group relative block overflow-hidden rounded-2xl shadow-lg"
                    >
                      {/* Imagem de fundo */}
                      {t.imagem_url ? (
                        <Image
                          src={t.imagem_url}
                          alt={t.titulo}
                          width={800}
                          height={600}
                          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                          className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${i === 0 ? 'aspect-[3/2] sm:aspect-[4/3]' : 'aspect-[4/3]'}`}
                        />
                      ) : (
                        <div className={`w-full bg-white/20 ${i === 0 ? 'aspect-[3/2] sm:aspect-[4/3]' : 'aspect-[4/3]'}`} />
                      )}
                      {/* Overlay gradiente sempre visível na base */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[var(--dj-secondary)]/90 via-[var(--dj-secondary)]/20 to-transparent" />
                      {/* Hover: teal suave */}
                      <div className="absolute inset-0 bg-[var(--dj-primary)]/0 group-hover:bg-[var(--dj-primary)]/20 transition-colors duration-300" />
                      {/* Texto */}
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <p className="font-display font-bold text-white text-sm leading-snug drop-shadow">
                          {t.titulo}
                        </p>
                        <p className="text-white/80 text-xs mt-1 line-clamp-2 leading-snug hidden group-hover:block">
                          {t.descricao_curta}
                        </p>
                        <span className="mt-2 inline-block text-[10px] font-bold uppercase tracking-wider text-[var(--dj-primary)] opacity-0 group-hover:opacity-100 transition-opacity">
                          Saiba Mais →
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
          <WaveDivider fill="var(--dj-primary)" bg="white" flip />
        </>
      )}

      {/* Depoimentos de Clientes */}
      {!!depoimentos?.length && (
        <section id="depoimentos" className="px-6 py-16 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            <Reveal>
              <h2 className="font-display font-extrabold text-2xl text-[var(--dj-secondary)] text-center mb-2">
                {texto(site.textos_customizados, 'home_depoimentos_titulo', 'O que nossos pacientes dizem')}
              </h2>
              <p className="text-center text-slate-500 text-sm mb-10">
                {texto(site.textos_customizados, 'home_depoimentos_subtitulo', 'Depoimentos reais de quem já passou pelo consultório.')}
              </p>
            </Reveal>
            {/* Mobile: scroll horizontal com snap; tablet+: grid normal — mesmo padrão de Cursos e Palestras */}
            <div className="depoimentos-scroll sm:grid sm:grid-cols-3 sm:gap-6">
              {depoimentos.map((d, i) => (
                <Reveal key={`${d.nome}-${i}`} delay={i * 70} className="depoimentos-card flex-shrink-0 sm:flex-shrink sm:block">
                  <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col">
                    <div className="flex gap-0.5 mb-3" role="img" aria-label={`${d.nota} de 5 estrelas`}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <span key={n} className={n <= d.nota ? 'text-amber-400' : 'text-slate-200'} aria-hidden="true">★</span>
                      ))}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed flex-1">&ldquo;{d.texto}&rdquo;</p>
                    <div className="flex items-center gap-3 mt-5 pt-4 border-t border-slate-100">
                      {d.foto_url ? (
                        <Image src={d.foto_url} alt={d.alt_text || d.nome} width={88} height={88} sizes="44px"
                          className="w-11 h-11 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-[var(--dj-primary)]/15 text-[var(--dj-primary)] font-display font-bold flex items-center justify-center flex-shrink-0">
                          {d.nome.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-[var(--dj-secondary)] truncate">{d.nome}</p>
                        {d.cargo_ou_contexto && (
                          <p className="text-xs text-slate-400 truncate">{d.cargo_ou_contexto}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cursos e Palestras */}
      {!!cursos?.length && (
        <section className="px-6 py-16 max-w-5xl mx-auto">
          <Reveal>
            <h2 className="font-display font-extrabold text-2xl text-[var(--dj-secondary)] text-center mb-2">
              {texto(site.textos_customizados, 'home_cursos_titulo', 'Agenda de Cursos e Palestras')}
            </h2>
            <p className="text-center text-slate-500 text-sm mb-10">
              {texto(site.textos_customizados, 'home_cursos_subtitulo', 'Também atuamos como palestrantes em instituições de ensino e eventos.')}
            </p>
          </Reveal>
          {/* Mobile: scroll horizontal tipo carrossel; tablet+: grid normal */}
          <div className="cursos-scroll sm:grid sm:grid-cols-3 sm:gap-6 mb-8">
            {cursos.map((c, i) => (
              <Link
                key={c.slug}
                href={`${base}/cursos-e-eventos/${c.slug}`}
                className="cursos-card group border border-slate-100 rounded-2xl overflow-hidden hover:border-[var(--dj-primary)] hover:shadow-lg transition-all flex-shrink-0 sm:flex-shrink sm:block"
              >
                {c.imagem_url && (
                  <div className="overflow-hidden">
                    <Image src={c.imagem_url} alt={c.titulo} width={640} height={480} sizes="(min-width: 640px) 33vw, 80vw" className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                )}
                <div className="p-5">
                  {/* Badge de índice */}
                  <span className="inline-block bg-[var(--dj-primary)]/10 text-[var(--dj-primary)] text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full mb-2">
                    Evento {i + 1}
                  </span>
                  <h3 className="font-display font-bold text-base text-[var(--dj-secondary)] mb-1.5 group-hover:text-[var(--dj-primary)] transition-colors">{c.titulo}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{c.descricao}</p>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center">
            <Link href={`${base}/cursos-e-eventos`} className="inline-block bg-[var(--dj-secondary)] text-white font-bold text-sm px-6 py-3 rounded-full hover:bg-[var(--dj-primary)] transition-colors">
              Ver todos os cursos e eventos
            </Link>
          </div>
        </section>
      )}

      {/* FAQ + foto do profissional */}
      {!!faqPrevia?.length && (
        <section className="px-5 sm:px-6 py-16 sm:py-20 bg-slate-50">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_300px] gap-12 items-start">
            <div>
              <Reveal>
                <p className="text-[var(--dj-primary)] font-bold text-xs uppercase tracking-widest mb-2">
                  {texto(site.textos_customizados, 'home_faq_eyebrow', 'Tire suas dúvidas')}
                </p>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--dj-secondary)] mb-8 leading-tight">
                  {texto(site.textos_customizados, 'home_faq_titulo', 'Dúvidas Frequentes')}
                </h2>
              </Reveal>
              <FaqAccordion itens={faqPrevia ?? []} />
              <div className="mt-8">
                <Link href={`${base}/duvidas-frequentes`} className="inline-block bg-[var(--dj-secondary)] text-white font-bold text-sm px-6 py-3 rounded-full hover:bg-[var(--dj-primary)] transition-colors shadow-md">
                  Ver todas as perguntas →
                </Link>
              </div>
            </div>
            {site.hero_imagem_url && (
              <Reveal className="hidden md:flex flex-col items-center gap-6">
                {/* Foto maior com moldura decorativa */}
                <div className="relative w-full max-w-[280px]">
                  <div className="absolute -top-3 -left-3 w-full h-full rounded-3xl border-2 border-[var(--dj-primary)]/40" />
                  <div className="absolute -bottom-3 -right-3 w-full h-full rounded-3xl bg-[var(--dj-secondary)]/10" />
                  <Image
                    width={560}
                    height={747}
                    sizes="280px"
                    src={site.hero_imagem_url}
                    alt={site.business_name}
                    className="relative w-full aspect-[3/4] rounded-3xl object-cover shadow-2xl border-4 border-white"
                  />
                  {/* Chip de destaque */}
                  <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-[var(--dj-primary)] text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
                    ✦ Atendimento humanizado
                  </div>
                </div>
                <div className="mt-8 text-center">
                  <p className="font-display font-bold text-[var(--dj-secondary)] text-base">{site.business_name}</p>
                  <p className="text-slate-400 text-xs mt-0.5">Clínica Odontológica</p>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Novidades */}
      {!!artigos?.length && (
        <section className="px-6 py-16 max-w-5xl mx-auto">
          <Reveal>
            <h2 className="font-display font-extrabold text-2xl text-[var(--dj-secondary)] text-center mb-2">
              {texto(site.textos_customizados, 'home_novidades_titulo', 'Novidades Clínicas')}
            </h2>
            <p className="text-center text-slate-500 text-sm mb-10">
              {texto(site.textos_customizados, 'home_novidades_subtitulo', 'Acompanhe nossos artigos e fique atualizado com os principais temas da área.')}
            </p>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            {artigos.map((a, i) => (
              <Reveal key={a.slug} delay={i * 100}>
                <Link href={`${base}/artigos/${a.slug}`} className="block group">
                  {a.capa_url && (
                    <div className="overflow-hidden rounded-2xl mb-3">
                      <Image src={a.capa_url} alt={a.titulo} width={640} height={400} sizes="(min-width: 640px) 33vw, 100vw" className="w-full aspect-[16/10] object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  <h3 className="font-display font-bold text-sm text-[var(--dj-secondary)] mb-1 leading-snug group-hover:text-[var(--dj-primary)] transition-colors">{a.titulo}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{a.resumo}</p>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="text-center">
            <Link href={`${base}/artigos`} className="inline-block border border-slate-200 text-[var(--dj-secondary)] font-bold text-sm px-6 py-3 rounded-full hover:bg-[var(--dj-secondary)] hover:text-white transition-colors">
              Ver todos os artigos
            </Link>
          </div>
        </section>
      )}

      {/* CTA final */}
      <section className="px-6 py-16 text-center bg-[var(--dj-secondary)]">
        <Reveal>
          <h2 className="font-display font-extrabold text-2xl text-white mb-4">
            {texto(site.textos_customizados, 'home_cta_titulo', 'Vamos cuidar do seu sorriso?')}
          </h2>
          <Link href={`${base}/contato`} className="inline-block bg-[var(--dj-primary)] text-white font-bold px-6 py-3.5 rounded-full hover:opacity-90 transition-opacity">
            Marcar consulta
          </Link>
        </Reveal>
      </section>
    </PageShell>
  )
}
