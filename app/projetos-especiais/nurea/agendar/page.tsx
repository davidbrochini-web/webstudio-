import type { Metadata } from 'next'
import { NU, TRATAMENTOS, nuUrl, schemaBreadcrumb } from '@/lib/nurea'
import { Crumbs, JsonLd } from '../_ui'
import Agenda from './Agenda'

const DESC =
  'Escolha o assunto, o formato e o melhor dia e horário para a sua primeira conversa com a psicóloga Daniele Pontes, em Mogi das Cruzes ou online.'

export const metadata: Metadata = {
  title: 'Agende sua primeira conversa',
  description: DESC,
  alternates: { canonical: '/agendar' },
  openGraph: { title: 'Agende sua primeira conversa', description: DESC, url: nuUrl('/agendar') },
}

export default async function Agendar({ searchParams }: { searchParams: Promise<{ assunto?: string }> }) {
  const { assunto } = await searchParams
  const inicial = TRATAMENTOS.some(t => t.slug === assunto) ? assunto : undefined
  return (
    <>
      <JsonLd data={schemaBreadcrumb([{ nome: 'Agendar', path: '/agendar' }])} />
      <header className="nu-pagehead nu-pagehead--tight">
        <div className="nu-wrap nu-narrow">
          <Crumbs itens={[{ nome: 'Agendar' }]} />
          <h1>Marque sua primeira conversa</h1>
          <p className="nu-lead">Quatro escolhas rápidas e sua mensagem sai pronta para o WhatsApp. Leva menos de um minuto.</p>
        </div>
      </header>
      <section className="nu-wrap nu-narrow" style={{ paddingBottom: '2rem' }}>
        <Agenda inicial={inicial} />
        <p className="nu-muted" style={{ marginTop: '1.5rem', fontSize: '.92rem' }}>
          Prefere escrever do seu jeito? Mande uma mensagem direto para {NU.telefoneExibicao}. Em situação de emergência, ligue 192 (SAMU) ou 188 (CVV).
        </p>
      </section>
    </>
  )
}
