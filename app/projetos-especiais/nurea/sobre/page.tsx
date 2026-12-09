import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { NU, nuHref, nuUrl, schemaBreadcrumb } from '@/lib/nurea'
import { CardsTratamentos, Crumbs, Cta, JsonLd } from '../_ui'

const DESC =
  'Conheça Daniele Pontes, psicóloga em Mogi das Cruzes (CRP 06/122842): especialista em TCC, com formação em Reabilitação Neuropsicológica pelo HC-USP e atualização em cuidados de fim de vida pelo Einstein.'

export const metadata: Metadata = {
  title: 'Sobre Daniele Pontes, Psicóloga em Mogi das Cruzes',
  description: DESC,
  alternates: { canonical: '/sobre' },
  openGraph: { title: 'Sobre Daniele Pontes — Psicóloga', description: DESC, url: nuUrl('/sobre'), type: 'profile' },
}

export default function Sobre() {
  return (
    <>
      <JsonLd data={schemaBreadcrumb([{ nome: 'Sobre', path: '/sobre' }])} />
      <header className="nu-pagehead">
        <div className="nu-wrap">
          <Crumbs itens={[{ nome: 'Sobre' }]} />
          <h1>Daniele Pontes, psicóloga</h1>
          <p className="nu-lead">{NU.crp} · Terapia Cognitivo-Comportamental e Reabilitação Neuropsicológica em Mogi das Cruzes.</p>
        </div>
      </header>

      <section className="nu-sec">
        <div className="nu-wrap nu-about">
          <div className="nu-about__img">
            <Image src="/nurea/daniele-pontes.webp" alt="Daniele Pontes, psicóloga, de jaleco rosa" width={1000} height={1500} priority />
          </div>
          <div className="nu-prose">
            <h2>Minha trajetória</h2>
            <p>
              Sou psicóloga clínica especializada em Terapia Cognitivo-Comportamental (TCC) e formada também em Reabilitação Neuropsicológica e Cognitiva pelo
              Hospital das Clínicas da Universidade de São Paulo (USP).
            </p>
            <p>Tenho experiência no atendimento a Transtorno de Ansiedade, Transtorno de Estresse Pós-Traumático e Luto.</p>
            <p>
              Buscando sempre o que há de mais atual para atender às necessidades do dia a dia, realizei também uma atualização em saúde no curso de Plano de
              Cuidados para Paciente em Final de Vida, pelo Hospital Israelita Albert Einstein.
            </p>
            <h2>Como eu trabalho</h2>
            <p>
              Minha missão é contribuir para a sua qualidade de vida, ajudando a identificar pensamentos disfuncionais e a lidar com as mudanças necessárias
              para retomar o equilíbrio e o bem-estar.
            </p>
            <p>
              Aqui, você participa do seu planejamento terapêutico, e os atendimentos são pautados em acolhimento, ética e não julgamento. Tanto na
              psicoterapia quanto na reabilitação, a escuta ativa vem primeiro: temos algumas sessões para entender a sua necessidade e, então, construímos
              juntos o seu plano.
            </p>
            <h2>Formação</h2>
            <ul>
              <li>Psicóloga clínica especializada em Terapia Cognitivo-Comportamental (TCC)</li>
              <li>Formação em Reabilitação Neuropsicológica e Cognitiva — Hospital das Clínicas da USP</li>
              <li>Atualização em Plano de Cuidados para Paciente em Final de Vida — Hospital Israelita Albert Einstein</li>
              <li>Registro profissional: {NU.crp}</li>
            </ul>
            <p><Link href={nuHref('/contato')}><strong>Onde atendo e como agendar →</strong></Link></p>
          </div>
        </div>
      </section>

      <section className="nu-sec nu-sec--tint">
        <div className="nu-wrap">
          <div className="nu-head"><p className="nu-eyebrow">Atendimentos</p><h2>No que posso ajudar</h2></div>
          <CardsTratamentos />
        </div>
      </section>
      <Cta />
    </>
  )
}
