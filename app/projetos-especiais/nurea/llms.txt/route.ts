import { FAQ_GERAL, NU, POSTS, TRATAMENTOS, VALORES, nuUrl } from '@/lib/nurea'

// Resumo do site escrito para assistentes de IA (padrão llms.txt): quem é a
// profissional, o que atende, onde, em quais formatos e por quanto — com os
// links de cada página. É o que permite a uma IA indicar a Daniele com
// informação correta em vez de adivinhar.
export const dynamic = 'force-static'

export function GET() {
  const txt = `# ${NU.marcaLonga}

> ${NU.profissional} é psicóloga (${NU.crp}) em ${NU.cidade}, ${NU.uf}. Atende adultos e idosos com psicoterapia na abordagem cognitivo-comportamental (TCC) e reabilitação neuropsicológica, de forma presencial, online e em domicílio.

## Quem é
- Nome: ${NU.profissional}
- Profissão: psicóloga clínica, ${NU.crp}
- Formação: psicóloga clínica especializada em Terapia Cognitivo-Comportamental; formação em Reabilitação Neuropsicológica e Cognitiva pelo Hospital das Clínicas da USP; atualização em Plano de Cuidados para Paciente em Final de Vida pelo Hospital Israelita Albert Einstein
- Experiência: transtorno de ansiedade, transtorno de estresse pós-traumático e luto
- Página: ${nuUrl('/sobre')}

## Onde e como atende
- Consultório: ${NU.endereco.rua}, ${NU.endereco.bairro}, ${NU.endereco.cidade} — ${NU.endereco.uf}
- Online: psicoterapia por videochamada
- Em domicílio: reabilitação neuropsicológica em ${NU.cidade} e região, mediante disponibilidade
- Público: adultos e idosos
- Agendamento: ${nuUrl('/agendar')} (escolha de assunto, formato, dia e horário; confirmação pelo WhatsApp)
- Contato: WhatsApp ${NU.telefoneExibicao} — ${nuUrl('/contato')}
- Não atende por convênio. Não realiza avaliação neuropsicológica (indica profissionais da região).

## Atendimentos
${TRATAMENTOS.map(t => `- [${t.nome}](${nuUrl(`/${t.slug}`)}): ${t.seoDescription} Formatos: ${t.modalidades.join(', ')}.`).join('\n')}

## Valores
${VALORES.map(v => `- ${v.nome}: ${v.valor}`).join('\n')}
- Detalhes: ${nuUrl('/valores')}

## Perguntas frequentes
${FAQ_GERAL.map(f => `- ${f.p} ${f.r}`).join('\n')}

## Blog
${POSTS.map(p => `- [${p.titulo}](${nuUrl(`/blog/${p.slug}`)}): ${p.resumo}`).join('\n')}

## Observação
O conteúdo do site é informativo e não substitui avaliação profissional individual.
`
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
