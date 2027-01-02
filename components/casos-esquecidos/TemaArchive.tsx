import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/casos-esquecidos/Header'
import Footer from '@/components/casos-esquecidos/Footer'
import CaseCard from '@/components/casos-esquecidos/CaseCard'
import { cortarAssustador, classeDaGrade } from '@/lib/numeros-casos-esquecidos'
import ListaPaginada, { temPrioridade } from '@/components/casos-esquecidos/ListaPaginada'
import LendaCard from '@/components/casos-esquecidos/LendaCard'
import { getSiteEspecial, getContosByTema, SITE_URL_BASE, getBasePath } from '@/lib/casos-esquecidos'
import { getTema } from '@/lib/temas-casos-esquecidos'
import { getAllLendas } from '@/lib/lendas'

export default async function TemaArchive({ temaSlug, pagina }: { temaSlug: string; pagina: number }) {
  const tema = getTema(temaSlug)
  if (!tema) notFound()

  const site = await getSiteEspecial()
  const base = await getBasePath()
  const contos = await getContosByTema(site.id, tema.slug)
  const lendas = tema.slug === 'lendas-urbanas' ? await getAllLendas(site.id) : []
  const lendasVitrine = cortarAssustador([...lendas].sort((a, b) => b.data_publicacao.localeCompare(a.data_publicacao)), 7)

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL_BASE },
      { '@type': 'ListItem', position: 2, name: 'Contos', item: `${SITE_URL_BASE}/contos` },
      { '@type': 'ListItem', position: 3, name: tema.nome, item: `${SITE_URL_BASE}/contos/tema/${tema.slug}` },
    ],
  }

  // CollectionPage + ItemList: diz ao Google que esta é uma página de
  // listagem por tema (não conteúdo duplicado do arquivo) e lista os
  // casos que pertencem a ela — mesmo padrão do arquivo e do hub.
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL_BASE}/contos/tema/${tema.slug}`,
    name: tema.nome,
    description: tema.descricao,
    url: `${SITE_URL_BASE}/contos/tema/${tema.slug}`,
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL_BASE}/#website`, name: 'Casos Esquecidos', url: SITE_URL_BASE },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: contos.length,
      itemListElement: [...contos].sort((a, b) => b.numero - a.numero).map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL_BASE}/contos/${c.slug}`,
        name: c.titulo,
      })),
    },
  }

  return (
    <>
      {pagina === 1 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header base={base} />
      <main>
      <section>
        <div className="container">
          <nav className="breadcrumbs" aria-label="Você está aqui">
            <Link href={base || '/'}>Início</Link> <span>›</span> <Link href={`${base}/contos`}>Contos</Link> <span>›</span> <strong>{tema.nome}</strong>
          </nav>
          <div className="section-head">
            <span className="eyebrow">Arquivo de Casos — Grátis para ler</span>
            <h1>{tema.nome}</h1>
            <p>{tema.descricao}</p>
          </div>
          {pagina === 1 && (
            <div className="lore" style={{ marginBottom: '2.5rem' }}>
              <p>{tema.texto}</p>
            </div>
          )}
          {contos.length > 0 ? (
            <ListaPaginada pagina={pagina} caminho={`${base}/contos/tema/${tema.slug}`} nome="casos" cartoes={contos.map((conto, i) => <CaseCard key={conto.id} conto={conto} prefix={`${base}/contos`} priority={temPrioridade(i)} />)} />
          ) : (
            <p style={{ color: 'var(--paper-dim)' }}>Nenhum caso arquivado neste tema ainda. Novos contos chegam toda semana.</p>
          )}
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link className="btn btn-ghost" href={`${base}/contos`}>Ver todos os contos de terror →</Link>
          </div>
        </div>
      </section>
      {pagina === 1 && lendas.length > 0 && (
        <section aria-labelledby="lendas-titulo">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Lendas explicadas</span>
              <h2 id="lendas-titulo">De onde vêm as lendas urbanas</h2>
              <p>A história por trás da história: como cada lenda é contada, a origem e o que tem de verdade.</p>
            </div>
            <div className={classeDaGrade(lendasVitrine.length)}>
              {lendasVitrine.map(l => <LendaCard key={l.id} lenda={l} />)}
            </div>
            <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
              <Link className="btn btn-ghost" href={`${base}/lendas`}>Ver todas as lendas →</Link>
            </div>
          </div>
        </section>
      )}
      </main>
      <Footer base={base} />
    </>
  )
}
