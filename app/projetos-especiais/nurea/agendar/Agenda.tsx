'use client'

import { useMemo, useState } from 'react'
import { NU, TRATAMENTOS } from '@/lib/nurea'

// Pedido de horário em 4 passos, pensado pro polegar no celular.
// Não é uma agenda conectada: a pessoa escolhe PREFERÊNCIAS e a mensagem
// sai pronta para o WhatsApp da Daniele, que confirma a disponibilidade.
// Por isso nenhum horário aparece como "livre" ou "ocupado".

const FORMATOS = [
  { id: 'Presencial', desc: 'No consultório, Centro de Mogi' },
  { id: 'Online', desc: 'Por videochamada' },
  { id: 'Em domicílio', desc: 'Reabilitação, em Mogi e região' },
] as const

const PERIODOS = [
  { id: 'Manhã', horas: ['08:00', '09:00', '10:00', '11:00'] },
  { id: 'Tarde', horas: ['13:00', '14:00', '15:00', '16:00', '17:00'] },
  { id: 'Noite', horas: ['18:00', '19:00'] },
] as const

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

function proximosDias(n: number) {
  const dias: Date[] = []
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  while (dias.length < n) {
    d.setDate(d.getDate() + 1)
    const w = d.getDay()
    if (w !== 0 && w !== 6) dias.push(new Date(d)) // segunda a sexta (sábado só se ela confirmar que atende)
  }
  return dias
}

export default function Agenda({ inicial }: { inicial?: string }) {
  const dias = useMemo(() => proximosDias(10), [])
  const [assunto, setAssunto] = useState<string>(inicial ?? '')
  const [formato, setFormato] = useState<string>(() => {
    const m = TRATAMENTOS.find(t => t.slug === inicial)?.modalidades ?? []
    return m.length === 1 ? m[0] : ''
  })
  const [dia, setDia] = useState<number | null>(null)
  const [hora, setHora] = useState<string>('')
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')

  const temaOk = !!assunto
  const formatoOk = !!formato
  const quandoOk = dia !== null && !!hora
  const pronto = temaOk && formatoOk && quandoOk && nome.trim().length > 1

  // Formatos oferecidos para cada assunto = modalidades do próprio atendimento
  // (reabilitação: presencial/domicílio; psicoterapia: presencial/online).
  const formatosDe = (slug: string): string[] =>
    TRATAMENTOS.find(t => t.slug === slug)?.modalidades ?? FORMATOS.map(f => f.id)
  const formatoValido = (f: string, slug = assunto) => formatosDe(slug).includes(f)

  function enviar() {
    if (!pronto || dia === null) {
      setErro(
        !temaOk ? 'Escolha o assunto da conversa.' :
        !formatoOk ? 'Escolha como prefere ser atendido.' :
        !quandoOk ? 'Escolha um dia e um horário de preferência.' :
        'Digite seu nome.'
      )
      return
    }
    const d = dias[dia]
    const tema = TRATAMENTOS.find(t => t.slug === assunto)?.nome ?? 'Ainda não sei, quero conversar'
    const quando = `${SEMANA[d.getDay()]}, ${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}, por volta das ${hora}`
    const msg = [
      `Olá, Daniele! Meu nome é ${nome.trim()} e gostaria de marcar uma primeira conversa.`,
      ``,
      `• Assunto: ${tema}`,
      `• Formato: ${formato}`,
      `• Preferência: ${quando}`,
      ``,
      `Se esse horário não estiver disponível, fico à disposição para combinarmos outro.`,
    ].join('\n')
    window.open(`https://wa.me/${NU.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="nu-ag">
      <fieldset className="nu-ag__step">
        <legend><span className="nu-ag__n">1</span> Sobre o que você quer conversar?</legend>
        <div className="nu-ag__opts">
          {TRATAMENTOS.map(t => (
            <button key={t.slug} type="button" className="nu-ag__opt" aria-pressed={assunto === t.slug}
              onClick={() => { setAssunto(t.slug); setErro(''); const ok = formatosDe(t.slug); setFormato(ok.length === 1 ? ok[0] : ok.includes(formato) ? formato : '') }}>
              {t.nome}
            </button>
          ))}
          <button type="button" className="nu-ag__opt" aria-pressed={assunto === 'outro'} onClick={() => { setAssunto('outro'); setErro('') }}>
            Ainda não sei
          </button>
        </div>
      </fieldset>

      <fieldset className="nu-ag__step" disabled={!temaOk}>
        <legend><span className="nu-ag__n">2</span> Como prefere ser atendido?</legend>
        <div className="nu-ag__opts nu-ag__opts--col">
          {FORMATOS.filter(f => formatoValido(f.id)).map(f => (
            <button key={f.id} type="button" className="nu-ag__opt nu-ag__opt--wide" aria-pressed={formato === f.id} onClick={() => { setFormato(f.id); setErro('') }}>
              <strong>{f.id}</strong><span>{f.desc}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="nu-ag__step" disabled={!formatoOk}>
        <legend><span className="nu-ag__n">3</span> Qual dia e horário você prefere?</legend>
        <div className="nu-ag__days" role="group" aria-label="Dia">
          {dias.map((d, i) => (
            <button key={i} type="button" className="nu-ag__day" aria-pressed={dia === i} onClick={() => { setDia(i); setErro('') }}
              aria-label={`${SEMANA[d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()]}`}>
              <span>{SEMANA[d.getDay()]}</span>
              <strong>{d.getDate()}</strong>
              <span>{MES[d.getMonth()]}</span>
            </button>
          ))}
        </div>
        {dia !== null && (
          <div className="nu-ag__times">
            {PERIODOS.map(p => (
              <div key={p.id}>
                <p className="nu-ag__per">{p.id}</p>
                <div className="nu-ag__opts">
                  {p.horas.map(h => (
                    <button key={h} type="button" className="nu-ag__opt nu-ag__opt--time" aria-pressed={hora === h} onClick={() => { setHora(h); setErro('') }}>{h}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className="nu-ag__step" disabled={!quandoOk}>
        <legend><span className="nu-ag__n">4</span> Como posso te chamar?</legend>
        <label className="nu-ag__label" htmlFor="nu-ag-nome">Seu nome</label>
        <input id="nu-ag-nome" className="nu-ag__input" type="text" autoComplete="given-name" enterKeyHint="send"
          value={nome} onChange={e => { setNome(e.target.value); setErro('') }} placeholder="Ex.: Ana" />
      </fieldset>

      {erro && <p className="nu-ag__erro" role="alert">{erro}</p>}

      <div className="nu-ag__bar">
        <button type="button" className="nu-btn nu-btn--primary nu-ag__send" onClick={enviar} aria-disabled={!pronto}>
          Enviar pedido pelo WhatsApp
        </button>
        <p className="nu-ag__hint">A Daniele confirma a disponibilidade pelo WhatsApp. Nada é cobrado nesta etapa.</p>
      </div>
    </div>
  )
}
