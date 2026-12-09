// Projeto Especial — Nurea (Daniele Pontes, psicóloga, Mogi das Cruzes).
//
// DEMONSTRAÇÃO (09/12/2026): site montado para apresentar à profissional.
// Todo o conteúdo fica neste arquivo, sem banco, de propósito — enquanto
// for demo não existe tenant, painel nem domínio. Quando ela fechar:
//   1. NU_INDEXAVEL = true e NU_BASE = '' (domínio próprio via domain-map
//      + rewrites no next.config.ts, igual Dr. João e Casos Esquecidos);
//   2. migrar tratamentos/FAQ/blog para as tabelas do painel.
//
// Regras de conteúdo (Código de Ética do Psicólogo / CFP):
//   - CRP visível em todas as páginas;
//   - nenhuma promessa de resultado, cura ou prazo;
//   - nenhum depoimento (nem real, nem inventado);
//   - os textos partem do que a própria Daniele publicou no site atual
//     (nureapsi.com) e precisam da revisão dela antes de ir ao ar.

export const NU_INDEXAVEL = false
/** Prefixo interno enquanto não há domínio. Com domínio próprio vira ''. */
export const NU_BASE = '/projetos-especiais/nurea'
/** URL pública pretendida (usada em canonical, sitemap, schema e llms.txt). */
export const NU_URL = 'https://www.nureapsi.com'

export const nuHref = (path = '') => `${NU_BASE}${path}` || '/'
export const nuUrl = (path = '') => `${NU_URL}${path}`

export const NU = {
  marca: 'Nurea',
  marcaLonga: 'Nurea — Núcleo de Reabilitação Neuropsicológica e Psicologia Clínica',
  profissional: 'Daniele Pontes',
  titulo: 'Psicóloga',
  crp: 'CRP 06/122842',
  cidade: 'Mogi das Cruzes',
  uf: 'SP',
  regiao: 'Mogi das Cruzes e Alto Tietê',
  endereco: {
    rua: 'Rua Princesa Isabel de Bragança, 145 — Sala 41',
    bairro: 'Centro',
    cidade: 'Mogi das Cruzes',
    uf: 'SP',
  },
  telefoneExibicao: '(11) 97460-7066',
  telefoneE164: '+5511974607066',
  whatsapp: '5511974607066',
  frase: 'Cada emoção tem uma mensagem importante para você.',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Rua Princesa Isabel de Bragança, 145, Sala 41, Centro, Mogi das Cruzes - SP'),
} as const

export function nuWhats(mensagem = 'Olá, Daniele! Vi o seu site e gostaria de agendar uma primeira conversa.') {
  return `https://wa.me/${NU.whatsapp}?text=${encodeURIComponent(mensagem)}`
}

export type Faq = { p: string; r: string }

export type Tratamento = {
  slug: string
  /** Nome curto (menu, cards) */
  nome: string
  /** H1 da página */
  h1: string
  /** <title> — profissão/tema + cidade */
  seoTitle: string
  seoDescription: string
  /** Frase de apoio do topo */
  resumo: string
  /** Para quem procura (card da home) */
  paraQuem: string
  modalidades: string[]
  /** Blocos de texto: título + parágrafos */
  secoes: { titulo: string; paragrafos: string[]; lista?: string[] }[]
  faq: Faq[]
  whatsMsg: string
}

export const TRATAMENTOS: Tratamento[] = [
  {
    slug: 'reabilitacao-neuropsicologica',
    nome: 'Reabilitação neuropsicológica',
    h1: 'Reabilitação neuropsicológica em Mogi das Cruzes',
    seoTitle: 'Reabilitação Neuropsicológica em Mogi das Cruzes',
    seoDescription:
      'Reabilitação neuropsicológica e cognitiva para adultos e idosos após AVC, traumatismo craniano ou com alterações de memória. Presencial ou em domicílio, em Mogi das Cruzes.',
    resumo:
      'Um trabalho estruturado para estimular e adaptar as funções cognitivas, comportamentais e emocionais depois de uma lesão neurológica ou durante um quadro degenerativo.',
    paraQuem: 'Para quem passou por AVC, traumatismo craniano ou convive com alterações de memória.',
    modalidades: ['Presencial', 'Em domicílio'],
    secoes: [
      {
        titulo: 'O que é a reabilitação neuropsicológica',
        paragrafos: [
          'A Reabilitação Neuropsicológica (RN) é uma das áreas de atuação do psicólogo. O objetivo é trabalhar as funções cognitivas, comportamentais e emocionais de pessoas que passaram por um trauma neurológico ou que estão em um processo de neurodegeneração.',
          'Na prática, paciente e psicóloga definem metas ligadas ao dia a dia — lembrar compromissos, organizar tarefas, retomar atividades — e as sessões trabalham essas funções de forma planejada, sempre de acordo com a realidade de cada pessoa e de cada família.',
        ],
      },
      {
        titulo: 'Para quem costuma ser indicada',
        paragrafos: ['A RN é comumente recomendada em casos como:'],
        lista: [
          'Acidente vascular cerebral (AVC)',
          'Traumatismo cranioencefálico',
          'Afasia e demência frontotemporal',
          'Disfunções de memória',
          'Doença de Alzheimer e doença de Parkinson, para adaptação e qualidade de vida',
        ],
      },
      {
        titulo: 'Como funciona o atendimento',
        paragrafos: [
          'Antes de iniciar a reabilitação é necessária uma avaliação neuropsicológica. A Nurea não realiza essa avaliação, mas indica profissionais da região (para público infantil e adulto).',
          'O trabalho começa por uma entrevista inicial (anamnese), em que são levantadas as principais queixas e expectativas. A partir daí o plano é construído em conjunto. A quantidade de outras condições de saúde associadas interfere no tratamento, por isso cada plano é individual.',
          'Em quadros mais severos, parte do trabalho passa a ser o suporte a quem cuida: alinhar expectativas realistas sobre a condição e orientar a família, dentro da rotina que ela tem.',
        ],
      },
      {
        titulo: 'Atendimento em domicílio',
        paragrafos: [
          'Quando o deslocamento é difícil para o paciente, as sessões de reabilitação também podem acontecer em casa. O valor considera o tempo de sessão, os recursos utilizados e o deslocamento.',
        ],
      },
    ],
    faq: [
      {
        p: 'Preciso de uma avaliação neuropsicológica antes de começar?',
        r: 'Sim. A avaliação neuropsicológica vem antes da reabilitação, porque é ela que mostra quais funções precisam ser trabalhadas. A Nurea não faz a avaliação, mas indica profissionais da região para público infantil e adulto.',
      },
      {
        p: 'A reabilitação neuropsicológica pode ser feita em casa?',
        r: 'Sim. Nessa modalidade há a opção de atendimento em domicílio em Mogi das Cruzes e região, pensada para pacientes com dificuldade de deslocamento.',
      },
      {
        p: 'Quem tem Alzheimer ou Parkinson pode fazer reabilitação?',
        r: 'Pode. Pacientes com condições neurológicas degenerativas também podem realizar sessões de reabilitação, com foco em adaptação à condição e na manutenção do bem-estar do paciente e da rede de apoio.',
      },
      {
        p: 'Quanto custa a reabilitação neuropsicológica?',
        r: 'Os valores iniciais são a partir de R$ 200 por sessão e variam conforme o tempo de sessão, os recursos utilizados e o deslocamento, quando houver. A entrevista inicial (anamnese) custa R$ 150.',
      },
    ],
    whatsMsg: 'Olá, Daniele! Gostaria de saber mais sobre a reabilitação neuropsicológica.',
  },
  {
    slug: 'alzheimer-parkinson-e-demencias',
    nome: 'Alzheimer, Parkinson e demências',
    h1: 'Acompanhamento psicológico para Alzheimer, Parkinson e demências',
    seoTitle: 'Psicóloga para Alzheimer e Demências em Mogi das Cruzes',
    seoDescription:
      'Reabilitação e apoio psicológico para pessoas com Alzheimer, Parkinson e outras demências, e orientação para a família. Atendimento presencial ou em domicílio em Mogi das Cruzes.',
    resumo:
      'Quando o diagnóstico chega, a família inteira precisa se reorganizar. O acompanhamento olha para o paciente e para quem está ao lado dele.',
    paraQuem: 'Para famílias que receberam um diagnóstico e não sabem por onde começar.',
    modalidades: ['Presencial', 'Em domicílio'],
    secoes: [
      {
        titulo: 'O que o acompanhamento oferece',
        paragrafos: [
          'Pacientes com condições neurológicas degenerativas podem — e devem — ter acompanhamento. As sessões de reabilitação neuropsicológica trabalham a adaptação à condição e a manutenção do bem-estar, com metas definidas ao longo do processo.',
          'O foco não é reverter a doença. É cuidar da qualidade de vida possível em cada fase, respeitando o tempo e os limites do paciente.',
        ],
      },
      {
        titulo: 'A família faz parte do plano',
        paragrafos: [
          'Em quadros mais avançados, o trabalho inclui o suporte aos cuidadores: construir expectativas realistas sobre a condição e orientar, de acordo com a realidade de cada casa, como oferecer mais conforto e segurança no dia a dia.',
        ],
      },
      {
        titulo: 'Atendimento em casa, quando for melhor para o paciente',
        paragrafos: [
          'Sair de casa pode ser desgastante para quem tem limitações de mobilidade ou se desorienta com mudanças de ambiente. Por isso o atendimento também pode ser feito em domicílio, em Mogi das Cruzes e região.',
        ],
      },
    ],
    faq: [
      {
        p: 'Meu familiar recebeu o diagnóstico de Alzheimer. Por onde começo?',
        r: 'Um bom primeiro passo é uma conversa inicial para entender o momento do paciente e da família. A partir dela é possível planejar o acompanhamento e, se ainda não houver, indicar onde fazer a avaliação neuropsicológica.',
      },
      {
        p: 'O atendimento é só para o paciente ou também para a família?',
        r: 'Para os dois. Além das sessões com o paciente, há orientação e apoio psicológico para os familiares e cuidadores.',
      },
      {
        p: 'Vocês atendem em domicílio?',
        r: 'Sim, a reabilitação neuropsicológica pode ser feita em domicílio quando o paciente tem dificuldade de se deslocar.',
      },
    ],
    whatsMsg: 'Olá, Daniele! Tenho um familiar com diagnóstico neurológico e gostaria de conversar sobre o acompanhamento.',
  },
  {
    slug: 'atendimento-domiciliar',
    nome: 'Atendimento em domicílio',
    h1: 'Atendimento psicológico em domicílio em Mogi das Cruzes',
    seoTitle: 'Psicóloga em Domicílio (Home Care) em Mogi das Cruzes',
    seoDescription:
      'Reabilitação neuropsicológica em domicílio para pacientes com dificuldade de deslocamento, em Mogi das Cruzes e região. Daniele Pontes, psicóloga, CRP 06/122842.',
    resumo:
      'Para quem não consegue ir até o consultório, o consultório vai até a pessoa. O cuidado acontece no ambiente em que o paciente já se sente seguro.',
    paraQuem: 'Para pacientes com dificuldade de locomoção e famílias que precisam do cuidado em casa.',
    modalidades: ['Em domicílio'],
    secoes: [
      {
        titulo: 'Quando o atendimento em casa faz sentido',
        paragrafos: [
          'O atendimento em domicílio é oferecido na reabilitação neuropsicológica e foi pensado para situações em que o deslocamento é uma barreira: limitações de mobilidade depois de um AVC, quadros degenerativos avançados, pacientes acamados ou que se desorganizam fora do ambiente conhecido.',
        ],
      },
      {
        titulo: 'Como funciona',
        paragrafos: [
          'Tudo começa com uma entrevista inicial para entender a condição do paciente, a rotina da casa e as expectativas da família. Depois disso, o plano de sessões é combinado em conjunto.',
          'Trabalhar no próprio ambiente do paciente também permite orientar os familiares ali mesmo, com exemplos da rotina real.',
        ],
      },
      {
        titulo: 'Região atendida e valores',
        paragrafos: [
          'O atendimento em domicílio acontece em Mogi das Cruzes e região, mediante disponibilidade. Os valores variam de acordo com o tempo de sessão, os recursos utilizados e o deslocamento; os valores iniciais da reabilitação são a partir de R$ 200.',
        ],
      },
    ],
    faq: [
      {
        p: 'Quais bairros e cidades são atendidos em domicílio?',
        r: 'O atendimento em domicílio acontece em Mogi das Cruzes e região. Como depende de deslocamento e de agenda, o ideal é consultar a disponibilidade para o seu endereço pelo WhatsApp.',
      },
      {
        p: 'A psicoterapia (TCC) também é feita em casa?',
        r: 'A modalidade em domicílio é oferecida na reabilitação neuropsicológica. A psicoterapia na abordagem cognitivo-comportamental é feita no consultório ou online.',
      },
      {
        p: 'O deslocamento é cobrado à parte?',
        r: 'O valor da sessão em domicílio considera o tempo de sessão, os recursos utilizados e o deslocamento. O valor exato é informado antes do início do atendimento.',
      },
    ],
    whatsMsg: 'Olá, Daniele! Gostaria de consultar a disponibilidade de atendimento em domicílio.',
  },
  {
    slug: 'apoio-a-cuidadores',
    nome: 'Apoio a cuidadores',
    h1: 'Apoio psicológico para cuidadores e familiares',
    seoTitle: 'Apoio Psicológico para Cuidadores em Mogi das Cruzes',
    seoDescription:
      'Apoio psicológico para quem cuida de um familiar com doença neurológica ou em fim de vida. O cuidado também é para quem cuida. Presencial em Mogi das Cruzes ou online.',
    resumo: 'O cuidado também é para quem cuida. Quem sustenta a rotina de outra pessoa precisa de um espaço para si.',
    paraQuem: 'Para quem cuida de alguém e sente que está sobrecarregado.',
    modalidades: ['Presencial', 'Online'],
    secoes: [
      {
        titulo: 'Por que quem cuida também precisa de cuidado',
        paragrafos: [
          'Cuidar de um familiar com uma condição neurológica ou em tratamento prolongado muda a vida de quem cuida: o sono, o trabalho, as relações, os planos. É comum que o cuidador coloque as próprias necessidades em último lugar.',
          'O apoio psicológico oferece um espaço de escuta sem julgamento para falar do cansaço, da culpa, do medo e também das decisões práticas que aparecem pelo caminho.',
        ],
      },
      {
        titulo: 'O que trabalhamos juntos',
        paragrafos: ['Cada acompanhamento é construído a partir da realidade da família, mas costuma envolver:'],
        lista: [
          'Expectativas realistas sobre a condição do paciente',
          'Orientações para a rotina de cuidado, dentro do que é possível em cada casa',
          'Estratégias para lidar com a sobrecarga e com as próprias emoções',
          'O processo de luto, inclusive o que começa antes da perda',
        ],
      },
      {
        titulo: 'Experiência em cuidados de fim de vida',
        paragrafos: [
          'A Daniele realizou atualização em Plano de Cuidados para Paciente em Final de Vida pelo Hospital Israelita Albert Einstein, o que ajuda a conduzir conversas difíceis com o respeito que elas pedem.',
        ],
      },
    ],
    faq: [
      {
        p: 'Posso fazer o acompanhamento mesmo que meu familiar não seja paciente da Nurea?',
        r: 'Sim. O apoio é para você, cuidador ou familiar, independentemente de onde o paciente é acompanhado.',
      },
      {
        p: 'O atendimento para cuidadores pode ser online?',
        r: 'Sim. A psicoterapia é oferecida de forma presencial, em Mogi das Cruzes, ou online — o que costuma facilitar para quem tem pouco tempo livre.',
      },
    ],
    whatsMsg: 'Olá, Daniele! Cuido de um familiar e gostaria de saber mais sobre o apoio a cuidadores.',
  },
  {
    slug: 'terapia-cognitivo-comportamental',
    nome: 'Psicoterapia (TCC)',
    h1: 'Terapia Cognitivo-Comportamental (TCC) em Mogi das Cruzes',
    seoTitle: 'Psicóloga TCC em Mogi das Cruzes — Ansiedade, Depressão e Estresse',
    seoDescription:
      'Psicoterapia na abordagem cognitivo-comportamental (TCC) para adultos e idosos: ansiedade, depressão, fobias, estresse, burnout e autoestima. Presencial em Mogi das Cruzes ou online.',
    resumo:
      'Uma abordagem estruturada, focada no presente, que ajuda a identificar e mudar padrões de pensamento e de comportamento que causam sofrimento.',
    paraQuem: 'Para adultos e idosos lidando com ansiedade, depressão, estresse ou fobias.',
    modalidades: ['Presencial', 'Online'],
    secoes: [
      {
        titulo: 'O que é a TCC',
        paragrafos: [
          'A Terapia Cognitivo-Comportamental é uma abordagem terapêutica focada em identificar e mudar padrões de pensamento e comportamento disfuncionais. Foi criada na década de 1960 pelo psiquiatra Aaron Beck e tem como foco o momento presente.',
          'Ela parte do pressuposto de que emoção e comportamento são influenciados pela forma como interpretamos os acontecimentos. Por isso, a terapia ajuda a desenvolver estratégias para lidar com as situações que geram desconforto.',
        ],
      },
      {
        titulo: 'Para quem é indicada',
        paragrafos: [
          'A TCC é uma terapia de prazo limitado e com base científica. As demandas mais comuns são:',
        ],
        lista: [
          'Ansiedade e fobias',
          'Depressão',
          'Transtorno obsessivo-compulsivo (TOC)',
          'Traumas e estresse pós-traumático',
          'Estresse e burnout',
          'Distúrbios alimentares',
          'Autoestima e habilidades sociais',
          'Processos de luto',
        ],
      },
      {
        titulo: 'Como é o processo',
        paragrafos: [
          'Cada pessoa traz uma história de vida única, então o atendimento é personalizado. As primeiras sessões servem para entender a sua necessidade; depois disso, o plano de terapia é construído em conjunto — você participa do seu planejamento terapêutico.',
          'Os atendimentos são pautados em acolhimento, ética e não julgamento, respeitando o seu espaço e o seu tempo.',
        ],
      },
    ],
    faq: [
      {
        p: 'Quanto tempo dura a terapia cognitivo-comportamental?',
        r: 'A TCC é uma terapia de prazo limitado, mas a duração depende da demanda de cada pessoa. O plano é combinado depois das primeiras sessões e revisto ao longo do processo.',
      },
      {
        p: 'A terapia pode ser online?',
        r: 'Sim. A psicoterapia para adultos e idosos é oferecida de forma presencial, em Mogi das Cruzes, ou online.',
      },
      {
        p: 'Quanto custa a sessão?',
        r: 'Os valores da psicologia clínica são a partir de R$ 150. A entrevista inicial (anamnese) custa R$ 150. Não há atendimento por convênio.',
      },
      {
        p: 'Vocês atendem casais e jovens?',
        r: 'Essas modalidades dependem de disponibilidade. Entre em contato para verificar.',
      },
    ],
    whatsMsg: 'Olá, Daniele! Gostaria de agendar uma primeira conversa sobre psicoterapia (TCC).',
  },
  {
    slug: 'luto',
    nome: 'Luto',
    h1: 'Acompanhamento psicológico no luto',
    seoTitle: 'Psicóloga para Luto em Mogi das Cruzes',
    seoDescription:
      'Acompanhamento psicológico para o processo de luto, com psicóloga experiente em luto e em cuidados de fim de vida. Presencial em Mogi das Cruzes ou online.',
    resumo: 'O luto não tem prazo nem jeito certo. Ter com quem atravessar esse período faz diferença.',
    paraQuem: 'Para quem perdeu alguém ou acompanha uma despedida.',
    modalidades: ['Presencial', 'Online'],
    secoes: [
      {
        titulo: 'Um espaço para o que você está sentindo',
        paragrafos: [
          'A perda de alguém — ou a proximidade dessa perda — mexe com tudo: rotina, planos, identidade. O acompanhamento psicológico oferece um espaço de escuta em que não é preciso estar bem nem ter pressa.',
          'A Daniele tem experiência no atendimento a processos de luto e realizou atualização em Plano de Cuidados para Paciente em Final de Vida pelo Hospital Israelita Albert Einstein.',
        ],
      },
      {
        titulo: 'Como o acompanhamento acontece',
        paragrafos: [
          'A abordagem cognitivo-comportamental também é utilizada em processos de luto. As sessões ajudam a dar nome ao que se sente, a lidar com os pensamentos que mais pesam e a reorganizar a vida no seu tempo.',
        ],
      },
    ],
    faq: [
      {
        p: 'Existe um momento certo para procurar ajuda no luto?',
        r: 'Não há regra. Você pode procurar apoio logo depois da perda, muito tempo depois ou ainda durante o adoecimento de alguém próximo. A primeira conversa serve para entender o que faz sentido para você.',
      },
      {
        p: 'O atendimento pode ser online?',
        r: 'Sim, a psicoterapia é oferecida presencialmente em Mogi das Cruzes ou online.',
      },
    ],
    whatsMsg: 'Olá, Daniele! Estou passando por um processo de luto e gostaria de conversar.',
  },
]

export const getTratamento = (slug: string) => TRATAMENTOS.find(t => t.slug === slug)

export const FAQ_GERAL: Faq[] = [
  {
    p: 'Onde fica o consultório?',
    r: 'Na Rua Princesa Isabel de Bragança, 145, Sala 41, no Centro de Mogi das Cruzes (SP).',
  },
  {
    p: 'Quais são as formas de atendimento?',
    r: 'Presencial no consultório, online e, na reabilitação neuropsicológica, também em domicílio.',
  },
  {
    p: 'Como é a primeira sessão?',
    r: 'O processo começa com uma entrevista inicial (anamnese), para conhecer as principais queixas e expectativas. É nela que se constrói a aliança terapêutica e se reúnem as informações para planejar o atendimento. O valor é R$ 150.',
  },
  {
    p: 'Atende por convênio?',
    r: 'Não há atendimento por convênio. Há atendimento social, mediante disponibilidade de vagas.',
  },
  {
    p: 'Quem é atendido?',
    r: 'Adultos e idosos. Para outras modalidades, como casais e jovens, é preciso consultar a disponibilidade.',
  },
]

export const VALORES = [
  {
    nome: 'Entrevista inicial (anamnese)',
    valor: 'R$ 150',
    desc: 'Primeiro passo tanto da psicoterapia quanto da reabilitação. Serve para conhecer as principais queixas e expectativas e construir a aliança terapêutica.',
  },
  {
    nome: 'Psicologia clínica (TCC)',
    valor: 'a partir de R$ 150',
    desc: 'Atendimento na abordagem cognitivo-comportamental para adultos e idosos, presencial ou online.',
  },
  {
    nome: 'Reabilitação neuropsicológica',
    valor: 'a partir de R$ 200',
    desc: 'Presencial ou em domicílio. O valor varia conforme o tempo de sessão, os recursos utilizados e o deslocamento.',
  },
] as const

export type Post = {
  slug: string
  titulo: string
  seoDescription: string
  resumo: string
  data: string // ISO
  leitura: string
  categoria: string
  /** Blocos: h2 opcional + parágrafos */
  corpo: { h2?: string; p: string[]; lista?: string[] }[]
  relacionado: string // slug do tratamento
}

export const POSTS: Post[] = [
  {
    slug: 'laudo-nao-e-sentenca',
    titulo: 'Laudo não é sentença: ressignificando o seu diagnóstico',
    seoDescription:
      'Receber um diagnóstico assusta, mas um CID não define quem você é. Entenda como a psicoterapia pode ser aliada durante um tratamento de saúde.',
    resumo: 'Um CID descreve uma condição. Ele não descreve você, nem tudo o que ainda é possível viver.',
    data: '2026-12-09',
    leitura: '3 min',
    categoria: 'Diagnóstico',
    relacionado: 'terapia-cognitivo-comportamental',
    corpo: [
      {
        p: [
          'Poucas coisas pesam tanto quanto sair de uma consulta com um laudo na mão. A palavra escrita ali parece ocupar todo o espaço: de repente, tudo o que a pessoa era antes fica em segundo plano.',
          'Mas um CID não define quem você é. Ele é uma forma de nomear uma condição para que o tratamento possa ser planejado — não um resumo da sua história nem uma previsão fechada do seu futuro.',
        ],
      },
      {
        h2: 'O que muda quando o diagnóstico chega',
        p: [
          'É natural sentir medo, raiva, tristeza ou até alívio por finalmente ter uma explicação. Todas essas reações fazem sentido. O que costuma atrapalhar é ficar sozinho com pensamentos do tipo “minha vida acabou” ou “não vou mais conseguir nada”.',
          'Na Terapia Cognitivo-Comportamental, trabalhamos justamente esses pensamentos: olhamos para o que eles dizem, para o que a realidade mostra e para o que está ao seu alcance fazer agora.',
        ],
      },
      {
        h2: 'A psicoterapia como aliada do tratamento',
        p: [
          'Hoje, com o avanço das pesquisas farmacológicas e com o trabalho da psicoterapia, é possível buscar bem-estar e qualidade de vida durante um tratamento de saúde. A psicoterapia não substitui o acompanhamento médico: caminha junto com ele.',
          'Ressignificar um diagnóstico não é fingir que ele não existe. É encontrar um jeito de viver com ele sem que ele ocupe o lugar de tudo.',
        ],
      },
    ],
  },
  {
    slug: 'o-cuidado-tambem-para-quem-cuida',
    titulo: 'Apoio psicológico: o cuidado também para quem cuida',
    seoDescription:
      'Quem cuida de um familiar doente costuma se colocar por último. Veja por que o apoio psicológico ao cuidador faz parte do cuidado com o paciente.',
    resumo: 'Quem sustenta a rotina de outra pessoa também precisa de um lugar para descansar a cabeça.',
    data: '2026-12-09',
    leitura: '3 min',
    categoria: 'Cuidadores',
    relacionado: 'apoio-a-cuidadores',
    corpo: [
      {
        p: [
          'Quando alguém da família adoece, a atenção de todos se volta para o paciente — e é assim que deve ser. Só que, nos bastidores, existe uma pessoa que reorganizou a própria vida para dar conta de remédios, consultas, banho, alimentação e noites mal dormidas.',
          'Essa pessoa raramente é perguntada sobre como está.',
        ],
      },
      {
        h2: 'Sinais de que a sobrecarga chegou',
        p: ['Cada pessoa sente de um jeito, mas alguns sinais aparecem com frequência:'],
        lista: [
          'Cansaço que não passa com uma noite de sono',
          'Irritação com pequenas coisas e culpa logo em seguida',
          'Abandono das próprias consultas, amizades e atividades',
          'Sensação de que ninguém mais conseguiria fazer o que você faz',
        ],
      },
      {
        h2: 'Como o apoio psicológico ajuda',
        p: [
          'No acompanhamento a cuidadores, um dos focos é desenvolver expectativas realistas sobre a condição do paciente. Saber o que esperar de cada fase diminui a frustração e ajuda a tomar decisões com mais calma.',
          'Também trabalhamos orientações práticas, de acordo com a realidade de cada família, e abrimos espaço para falar do que normalmente não se fala: o cansaço, a culpa, o medo da perda.',
          'Cuidar de si não é tirar cuidado do outro. É o que permite continuar cuidando.',
        ],
      },
    ],
  },
  {
    slug: 'reabilitacao-neuropsicologica-para-que-serve',
    titulo: 'Reabilitação neuropsicológica: para que serve?',
    seoDescription:
      'Entenda o que é a reabilitação neuropsicológica, em quais casos costuma ser indicada (AVC, traumatismo, Alzheimer, Parkinson) e como funciona o atendimento.',
    resumo: 'O que é, para quem costuma ser indicada e o que esperar das sessões.',
    data: '2026-12-09',
    leitura: '4 min',
    categoria: 'Reabilitação',
    relacionado: 'reabilitacao-neuropsicologica',
    corpo: [
      {
        p: [
          'A Reabilitação Neuropsicológica (RN) é uma das áreas de atuação do psicólogo. Seu objetivo principal é trabalhar as funções cognitivas, comportamentais e emocionais de pacientes que passaram por traumas neurológicos ou que estão em um processo ativo de neurodegeneração.',
        ],
      },
      {
        h2: 'Em quais casos ela costuma ser recomendada',
        p: ['A RN é comumente recomendada para pacientes com:'],
        lista: [
          'Afasia ou demência frontotemporal',
          'AVC (acidente vascular cerebral)',
          'Traumatismo cranioencefálico',
          'Disfunções de memória',
          'Alzheimer ou Parkinson, com foco em qualidade de vida',
        ],
      },
      {
        h2: 'O que vem antes: a avaliação',
        p: [
          'Antes de iniciar a reabilitação é necessária uma avaliação neuropsicológica. É ela que mostra quais funções estão preservadas e quais precisam de trabalho. Também é importante saber que a quantidade de outras condições de saúde associadas interfere no tratamento.',
        ],
      },
      {
        h2: 'Como são as sessões',
        p: [
          'O paciente trabalha as funções cognitivas com metas e objetivos definidos ao longo das sessões, buscando adaptar a rotina à sua condição. Em casos severos, parte do trabalho é com os cuidadores, para orientar a família de acordo com a sua realidade.',
          'Para quem tem dificuldade de se deslocar, as sessões também podem ser feitas em domicílio.',
        ],
      },
    ],
  },
  {
    slug: 'o-que-e-tcc',
    titulo: 'Você sabe o que é a TCC?',
    seoDescription:
      'A Terapia Cognitivo-Comportamental (TCC) é uma abordagem estruturada e focada no presente. Veja como funciona e para quem é recomendada.',
    resumo: 'Uma abordagem focada no presente, estruturada e com base científica.',
    data: '2026-12-09',
    leitura: '3 min',
    categoria: 'Psicoterapia',
    relacionado: 'terapia-cognitivo-comportamental',
    corpo: [
      {
        p: [
          'A Terapia Cognitivo-Comportamental é uma abordagem terapêutica focada em identificar e mudar padrões de pensamento e comportamento disfuncionais. Foi criada na década de 1960 pelo psiquiatra Aaron Beck e tem como foco o momento presente.',
        ],
      },
      {
        h2: 'A ideia central',
        p: [
          'A TCC parte do pressuposto de que emoção e comportamento são influenciados pela forma como lidamos com os acontecimentos. Duas pessoas podem viver a mesma situação e reagir de formas muito diferentes, dependendo do que pensam sobre ela.',
          'Em terapia, aprendemos a perceber esses pensamentos automáticos, a questioná-los e a testar novas formas de agir.',
        ],
      },
      {
        h2: 'Para quem é recomendada',
        p: [
          'A TCC é recomendada principalmente quando a pessoa está em sofrimento psíquico e precisa de uma terapia breve e com base científica. É utilizada em casos de ansiedade, fobias, depressão, TOC, traumas, distúrbios alimentares, questões de autoestima e processos de luto.',
        ],
      },
      {
        h2: 'Como começar',
        p: [
          'O primeiro passo é uma entrevista inicial (anamnese). Depois de algumas sessões para entender a sua necessidade, o plano de terapia é construído em conjunto — você participa do seu planejamento terapêutico.',
        ],
      },
    ],
  },
]

export const getPost = (slug: string) => POSTS.find(p => p.slug === slug)

export const fmtData = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

// ---------- Dados estruturados (schema.org) ----------

export function schemaBase() {
  const id = (s: string) => `${NU_URL}/#${s}`
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': id('daniele'),
      name: NU.profissional,
      jobTitle: 'Psicóloga',
      description:
        'Psicóloga clínica especializada em Terapia Cognitivo-Comportamental (TCC), com formação em Reabilitação Neuropsicológica e Cognitiva pelo Hospital das Clínicas da Universidade de São Paulo (USP).',
      identifier: { '@type': 'PropertyValue', propertyID: 'CRP', value: '06/122842' },
      image: nuUrl('/nurea/daniele-pontes.webp'),
      url: nuUrl('/sobre'),
      worksFor: { '@id': id('consultorio') },
      knowsAbout: [
        'Terapia Cognitivo-Comportamental',
        'Reabilitação neuropsicológica',
        'Transtorno de ansiedade',
        'Transtorno de estresse pós-traumático',
        'Luto',
        'Apoio a cuidadores',
      ],
      alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Hospital das Clínicas da Universidade de São Paulo (USP)' }],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalBusiness',
      '@id': id('consultorio'),
      name: NU.marcaLonga,
      alternateName: 'Nurea Psi',
      url: NU_URL,
      logo: nuUrl('/nurea/logo.png'),
      image: nuUrl('/nurea/og.jpg'),
      telephone: NU.telefoneE164,
      priceRange: 'R$ 150 – R$ 200+',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Rua Princesa Isabel de Bragança, 145, Sala 41',
        addressLocality: 'Mogi das Cruzes',
        addressRegion: 'SP',
        addressCountry: 'BR',
      },
      areaServed: [{ '@type': 'City', name: 'Mogi das Cruzes' }, { '@type': 'AdministrativeArea', name: 'Alto Tietê' }],
      availableLanguage: 'pt-BR',
      founder: { '@id': id('daniele') },
      employee: { '@id': id('daniele') },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Atendimentos',
        itemListElement: TRATAMENTOS.map(t => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: t.nome, url: nuUrl(`/${t.slug}`), description: t.seoDescription },
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': id('site'),
      url: NU_URL,
      name: NU.marca,
      inLanguage: 'pt-BR',
      publisher: { '@id': id('consultorio') },
    },
  ]
}

export const schemaFaq = (faq: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(f => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: f.r } })),
})

export const schemaBreadcrumb = (itens: { nome: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ nome: 'Início', path: '' }, ...itens].map((i, n) => ({
    '@type': 'ListItem',
    position: n + 1,
    name: i.nome,
    item: nuUrl(i.path),
  })),
})
