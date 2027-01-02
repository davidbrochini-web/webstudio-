import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/casos-esquecidos/Header'
import Footer from '@/components/casos-esquecidos/Footer'
import CaseCard from '@/components/casos-esquecidos/CaseCard'
import DocCard from '@/components/casos-esquecidos/DocCard'
import { getSiteEspecial, getContoBySlug, getAllContos, getContosRelacionados, getContoAdjacente, emRodizio, imagemAbsoluta, altDoConto, htmlToText, SITE_URL_BASE, getBasePath, ogBase, metaDescricao, dataModificacao } from '@/lib/casos-esquecidos'
import SectionBg from '@/components/casos-esquecidos/SectionBg'
import { getTema } from '@/lib/temas-casos-esquecidos'
import { getAllDocumentarios } from '@/lib/documentarios'
import { getAllLendas } from '@/lib/lendas'
import { getStoryDoConto, EN_URL, EN_BASE } from '@/lib/casos-esquecidos-en'

export const revalidate = 604800 // ISR 7 dias (só rede de segurança). Publicação agendada e edição entram na hora via /api/cron/revalidar-casos-esquecidos (pg_cron horário, só quando há mudança) e pelo painel

export async function generateStaticParams() {
  // Defensivo: se as env vars do Supabase não estiverem disponíveis no
  // ambiente de build (ex: CI sem os secrets configurados), não trava o
  // build — as páginas simplesmente renderizam sob demanda no primeiro
  // acesso e entram no cache do ISR a partir daí (mesmo efeito prático).
  try {
    const site = await getSiteEspecial()
    const contos = await getAllContos(site.id)
    return contos.map(c => ({ slug: c.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const site = await getSiteEspecial()
  const conto = await getContoBySlug(site.id, slug)
  if (!conto) return {}
  const ogImage = imagemAbsoluta(conto.imagem_url)
  // hreflang só quando existe tradução publicada e revisada
  const en = await getStoryDoConto(site.id, conto.id)
  // 18/12: o título era "{título} — Caso Nº 0NN". O número ninguém busca, e
  // com as páginas de lenda (/lendas) o conto e a lenda disputavam a mesma
  // busca (ex.: "ritual do elevador"). "Conto de Terror" separa a intenção
  // (história x explicação) e põe no título o termo que as pessoas digitam.
  // O número do caso continua no cabeçalho da página e no JSON-LD.
  // Com o sufixo do site o limite é ~60: título longo sai sem o sufixo.
  const tituloSeo = `${conto.titulo} — Conto de Terror`
  // 02/01/2027: titulo_seo (até 60, já completo) diz do que o conto trata.
  return {
    title: conto.titulo_seo
      ? { absolute: conto.titulo_seo }
      : `${tituloSeo} | Casos Esquecidos`.length <= 60 ? tituloSeo : { absolute: tituloSeo },
    ...(conto.palavras_chave?.length ? { keywords: ['conto de terror', ...conto.palavras_chave] } : {}),
    description: metaDescricao(conto.resumo),
    robots: { index: true, follow: true, 'max-image-preview': 'large' } as Metadata['robots'],
    openGraph: {
      ...ogBase(`/contos/${conto.slug}`),
      title: `${conto.titulo} — Conto de Terror por D. Broch`,
      description: conto.resumo,
      images: ogImage
        ? [{ url: ogImage, width: 1600, height: 700, alt: altDoConto(conto) }]
        : [{ url: `${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`, width: 1200, height: 630 }],
      type: 'article',
      publishedTime: conto.data_publicacao || conto.created_at,
      modifiedTime: dataModificacao(conto),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${conto.titulo} — Conto de Terror por D. Broch`,
      description: conto.resumo,
      images: ogImage ? [ogImage] : [`${SITE_URL_BASE}/assets/casos-esquecidos/og-home.jpg`],
    },
    alternates: {
      canonical: `${SITE_URL_BASE}/contos/${conto.slug}`,
      ...(en ? { languages: { 'pt-BR': `${SITE_URL_BASE}/contos/${conto.slug}`, en: `${EN_URL}/stories/${en.slug}` } } : {}),
    },
  }
}

export default async function ContoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const site = await getSiteEspecial()
  const base = await getBasePath()
  const conto = await getContoBySlug(site.id, slug)
  if (!conto) notFound()

  const [relacionados, anterior, proximo, en, docs, lendas] = await Promise.all([
    getContosRelacionados(site.id, conto.temas || [], conto.numero, 2),
    getContoAdjacente(site.id, conto.numero, 'anterior'),
    getContoAdjacente(site.id, conto.numero, 'proximo'),
    getStoryDoConto(site.id, conto.id),
    getAllDocumentarios(site.id),
    getAllLendas(site.id),
  ])
  // Página de lenda ligada a este conto (se houver). O link NÃO cita o nome
  // da lenda: pela regra editorial o nome fica só na página de lenda.
  const lenda = lendas.find(l => l.conto_id === conto.id)
  // "Leia a seguir" (18/12): 2 contos do mesmo tema + 1 caso real, logo
  // depois do texto. O Analytics mostrou que o leitor entra pela home/lista
  // e lê ~4 páginas por visita; o fim do conto é o melhor ponto pra indicar
  // a próxima leitura, e os casos reais quase não recebiam visita vinda dos
  // contos. O caso real roda pelo número do conto (todos recebem links).
  const casoReal = emRodizio(docs, conto.numero, 1)[0]

  // data_publicacao é a data real em que o caso ficou público (contos
  // agendados são inseridos no banco dias antes — created_at seria a
  // data de inserção, não a de publicação). Vale pro texto da página,
  // pro OG e pro JSON-LD: é o sinal de "frescor" que o Google lê.
  const dataPubIso = conto.data_publicacao || conto.created_at
  const dataPub = new Date(dataPubIso)
  const dataFormatada = dataPub.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' })

  const textoPuro = htmlToText(conto.texto_html)
  const wordCount = textoPuro.split(/\s+/).filter(Boolean).length
  const minutosLeitura = Number((conto.tempo_leitura || '').match(/\d+/)?.[0] || Math.max(1, Math.round(wordCount / 205)))
  const nomesTemas = (conto.temas || []).map(t => getTema(t)?.nomeCurto).filter(Boolean) as string[]
  const imagemAbs = imagemAbsoluta(conto.imagem_url)

  // ShortStory + Article no mesmo nó: ShortStory descreve o que a página
  // é de verdade; Article é o tipo que o Google usa pra elegibilidade de
  // rich result de artigo (headline/image/datePublished/author). Multi-
  // type é JSON-LD válido. isAccessibleForFree é o sinal explícito de
  // "grátis" — casa com a intenção de busca "para ler grátis".
  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': ['ShortStory', 'Article'],
    '@id': `${SITE_URL_BASE}/contos/${conto.slug}#conto`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL_BASE}/contos/${conto.slug}` },
    headline: conto.titulo,
    name: conto.titulo,
    alternativeHeadline: `Caso Nº ${String(conto.numero).padStart(3, '0')}`,
    description: conto.resumo,
    author: {
      '@type': 'Person',
      name: 'D. Broch',
      url: `${SITE_URL_BASE}/sobre`,
      sameAs: ['https://www.amazon.com.br/dp/B0F6D1LXSV', 'https://www.instagram.com/db.casosesquecidos/'],
    },
    publisher: { '@type': 'Person', name: 'D. Broch', url: `${SITE_URL_BASE}/sobre` },
    url: `${SITE_URL_BASE}/contos/${conto.slug}`,
    genre: ['Terror', 'Horror', ...nomesTemas],
    keywords: ['conto de terror', 'história de terror grátis', ...(conto.palavras_chave || []), ...nomesTemas.map(t => `terror ${t.toLowerCase()}`)].join(', '),
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
    isFamilyFriendly: false,
    datePublished: dataPubIso,
    dateModified: dataModificacao(conto),
    wordCount,
    timeRequired: `PT${minutosLeitura}M`,
    position: conto.numero,
    image: imagemAbs ? { '@type': 'ImageObject', url: imagemAbs, width: 1600, height: 700, caption: altDoConto(conto) } : undefined,
    isPartOf: {
      '@type': ['WebSite', 'CreativeWorkSeries'],
      '@id': `${SITE_URL_BASE}/#website`,
      name: 'Casos Esquecidos',
      url: SITE_URL_BASE,
    },
  })

  const breadcrumbJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL_BASE },
      { '@type': 'ListItem', position: 2, name: 'Contos', item: `${SITE_URL_BASE}/contos` },
      { '@type': 'ListItem', position: 3, name: conto.titulo, item: `${SITE_URL_BASE}/contos/${conto.slug}` },
    ],
  })

  // Banner na página usa o valor cru — relativo funciona direto contra
  // o host atual. imagemAbsoluta() só é necessária pra metadata/OG/
  // JSON-LD acima, que exigem URL totalmente qualificada.
  const banner = conto.imagem_url

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <Header base={base} />
      <main>

      <SectionBg as="div" className="story-header" src="/assets/casos-esquecidos/bg/livro-desk.webp" priority>
        <div className="container">
          <nav className="breadcrumbs" aria-label="Você está aqui">
            <Link href={base || '/'}>Início</Link> <span>›</span> <Link href={`${base}/contos`}>Contos</Link> <span>›</span> <strong>{conto.titulo}</strong>
          </nav>
          <span className="case-number">Caso Nº {String(conto.numero).padStart(3, '0')} — Arquivo aberto</span>
          <h1>{conto.titulo}</h1>
          {en && <p className="byline"><Link href={`${EN_BASE}/stories/${en.slug}`} hrefLang="en" lang="en" style={{ color: 'var(--gold)' }}>Read in English →</Link></p>}
          <p className="byline">Por <Link href={`${base}/sobre`} style={{ color: 'var(--gold)' }}>D. Broch</Link> · Arquivado em {dataFormatada}</p>
          {conto.temas && conto.temas.length > 0 && (
            <div className="tema-tags">
              {conto.temas.map(t => {
                const tema = getTema(t)
                return tema ? (
                  <Link key={t} href={`${base}/contos/tema/${t}`} className="tema-tag">{tema.nomeCurto}</Link>
                ) : null
              })}
            </div>
          )}
        </div>
      </SectionBg>

      {banner && (
        <Image
          src={banner}
          alt={altDoConto(conto)}
          width={1600}
          height={700}
          className="story-banner"
          priority
          sizes="100vw"
        />
      )}

      <article
        className="story-body"
        dangerouslySetInnerHTML={{ __html: conto.texto_html }}
      />

      {(relacionados.length > 0 || casoReal) && (
        <section className="container related-cases" aria-label="Leia a seguir">
          <span className="eyebrow">Leia a seguir</span>
          <div className="case-grid">
            {relacionados.map(r => <CaseCard key={r.slug} conto={r} prefix={`${base}/contos`} />)}
            {casoReal && <DocCard doc={casoReal} />}
          </div>
        </section>
      )}

      {(anterior || proximo) && (
        <nav className="story-adjacent-nav container" aria-label="Navegação entre casos">
          {anterior ? (
            <Link href={`${base}/contos/${anterior.slug}`} className="adjacent-link adjacent-prev">
              <span className="adjacent-label">← Caso anterior</span>
              <span className="adjacent-title">{anterior.titulo}</span>
            </Link>
          ) : <span />}
          {proximo ? (
            <Link href={`${base}/contos/${proximo.slug}`} className="adjacent-link adjacent-next">
              <span className="adjacent-label">Próximo caso →</span>
              <span className="adjacent-title">{proximo.titulo}</span>
            </Link>
          ) : <span />}
        </nav>
      )}

      {/* Links internos para as páginas de entrada (15/12): ajudam o Google a
          descobrir/valorizar as páginas ainda não indexadas e levam o leitor
          pra próxima leitura. */}
      <nav className="container tema-tags" aria-label="Explore o arquivo" style={{ marginTop: '2rem' }}>
        <span className="eyebrow" style={{ width: '100%' }}>Explore o arquivo</span>
        {lenda && <Link href={`${base}/lendas/${lenda.slug}`} className="tema-tag">A lenda por trás deste caso</Link>}
        <Link href={`${base}/contos/curtos`} className="tema-tag">Histórias de terror curtas</Link>
        <Link href={`${base}/contos/suspense`} className="tema-tag">Contos de suspense</Link>
        <Link href={`${base}/creepypasta-brasileira`} className="tema-tag">Creepypasta brasileira</Link>
        <Link href={`${base}/lendas`} className="tema-tag">Lendas urbanas explicadas</Link>
        <Link href={`${base}/contos/brasileiros`} className="tema-tag">Contos brasileiros</Link>
        <Link href={`${base}/contos/para-dormir`} className="tema-tag">Pra ler antes de dormir</Link>
        <Link href={`${base}/arquivos`} className="tema-tag">Casos reais</Link>
      </nav>

      <div className="story-end">
        <span className="eyebrow">Gostou deste caso?</span>
        <p style={{ color: 'var(--paper-dim)' }}>Os contos são gratuitos, mas levam tempo pra escrever. Se este te tirou o sono, considere apoiar o trabalho.</p>
        <div className="story-end-actions">
          <a className="btn btn-primary" href="https://www.amazon.com.br/dp/B0F6D1LXSV" target="_blank" rel="noopener">Comprar o livro na Amazon</a>
          <Link className="btn btn-ghost" href={`${base}/#apoio`}>Apoiar via Pix</Link>
        </div>
      </div>

      </main>
      <Footer base={base} />
    </>
  )
}
