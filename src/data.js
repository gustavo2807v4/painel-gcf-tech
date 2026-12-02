// Meta de receita recorrente (MRR) — ajuste para a sua realidade.
export const META_MRR = 4000;
export const META_CLIENTES = 10;

// Pacotes de EXEMPLO — troque pelos seus. Preenchem o formulário ao escolher o pacote.
export const PACOTES = [
  { id: 'Presença', setup: 1000, mensalidade: 100 },
  { id: 'Atendente IA', setup: 1000, mensalidade: 300 },
  { id: 'Completo', setup: 2500, mensalidade: 500 },
];

export const STATUS = ['Lead', 'Diagnóstico', 'Proposta', 'Fechado', 'Cancelado'];

export const STATUS_COR = {
  Lead: 'bg-zinc-700/60 text-zinc-200',
  'Diagnóstico': 'bg-sky-500/15 text-sky-300',
  Proposta: 'bg-violet-500/15 text-violet-300',
  Fechado: 'bg-emerald-500/15 text-emerald-300',
  Cancelado: 'bg-rose-500/15 text-rose-300',
};

export const PLACAS = [
  { n: 1, emoji: '🔥', nome: 'Prova de Fogo', mrr: 400, desc: 'Você provou que consegue vender e entregar' },
  { n: 3, emoji: '⚡', nome: 'Primeira Tração', mrr: 1200, desc: 'Não foi sorte — é repetível' },
  { n: 5, emoji: '🏋️', nome: 'Meio Caminho', mrr: 2000, desc: 'Metade do caminho até a meta' },
  { n: 10, emoji: '🥉', nome: 'Placa de Bronze', mrr: 4000, desc: 'Meta principal de receita recorrente batida', principal: true },
  { n: 20, emoji: '🥈', nome: 'Placa de Prata', mrr: 8000, desc: 'Virou negócio de verdade, não bico' },
  { n: 30, emoji: '🥇', nome: 'Placa de Ouro', mrr: 12000, desc: 'Hora de pensar em ajudante ou sócio' },
  { n: 50, emoji: '💎', nome: 'Placa de Platina', mrr: 20000, desc: 'Operação, não mais autônomo sozinho' },
  { n: 100, emoji: '🏛️', nome: 'Placa de Diamante', mrr: 40000, desc: 'GCF Tech como empresa séria no mercado' },
];

export const RECOMPENSAS_PADRAO = {
  // Exemplos — cada um define as suas recompensas na tela de Ajustes.
  3: 'Comemorar a primeira tração',
  10: 'Um presente para mim mesmo',
  20: 'Uma recompensa grande'
};

// Índice = new Date().getDay() (0 = domingo)
export const MANTRAS = [
  { dia: 'Domingo', texto: 'Descanso também constrói. Amanhã eu volto.' },
  { dia: 'Segunda', texto: 'Hoje eu planto. A colheita é consequência.' },
  { dia: 'Terça', texto: 'Cada abordagem é um bilhete de rifa. Compre muitos.' },
  { dia: 'Quarta', texto: 'Disciplina é fazer mesmo sem vontade.' },
  { dia: 'Quinta', texto: 'O follow-up é onde o dinheiro se esconde.' },
  { dia: 'Sexta', texto: 'Revisar, comemorar a vitória da semana, recarregar.' },
  { dia: 'Sábado', texto: 'Um passo pequeno ainda é um passo à frente.' },
];

// Metas diárias. Com "alvo" = contador; sem alvo = checkbox.
// "ajuda" explica o que é, como fazer e o que conta; "licao" liga à área de Estudos.
export const METAS = [
  {
    id: 'prospects',
    label: 'Prospects novos contatados',
    alvo: 5,
    ajuda: {
      oque: 'Prospect é um negócio que ainda não conhece você. Contatar é fazer a primeira abordagem: o objetivo é abrir uma conversa, não vender.',
      como: [
        'Pegue 5 negócios da sua lista (Google Maps, Instagram ou rua) que vivem de WhatsApp.',
        'Mande uma mensagem personalizada (nome + um detalhe do negócio + uma pergunta) ou passe na porta.',
        'Cadastre cada um como "Lead" na aba Clientes — ele aparece em "Quem chamar hoje".',
        'Use o botão WhatsApp da agenda (a mensagem já vem escrita) e depois toque em Feito. Isso conta aqui sozinho.',
      ],
      conta: 'Conta: mensagem enviada ou conversa presencial com um negócio NOVO. Não conta: só pesquisar, só seguir no Instagram, ou falar de novo com quem já foi abordado (isso é follow-up).',
      dica: 'Faça as 5 logo de manhã, antes de qualquer outra coisa. Abordagem deixada para o fim do dia não acontece.',
      licao: 'abordagem',
    },
  },
  {
    id: 'followups',
    label: 'Follow-ups',
    alvo: 3,
    ajuda: {
      oque: 'Follow-up é o contato seguinte com alguém que JÁ foi abordado e ainda não fechou. Poucas vendas fecham no primeiro contato — a maioria precisa de vários.',
      como: [
        'Veja o card "Quem chamar hoje" no Início: ele já mostra quem está na vez e qual o passo da cadência.',
        'Siga a cadência: dia 2 manda o print do teste da dor, dia 4 oferece demo, dia 7 envia proposta, dias 10 e 14 lembrete leve.',
        'Toda mensagem precisa trazer algo novo: um caso, uma dica, uma pergunta fácil ou uma vaga de instalação.',
        'Toque em Feito depois de enviar: conta aqui sozinho e agenda o próximo passo. (Contato fora da agenda: aperte + aqui.)',
      ],
      conta: 'Conta: mensagem, ligação ou visita para um lead que já estava no seu pipeline. Não conta: "e aí, pensou?" sem nada novo (até conta, mas não funciona).',
      dica: 'Se o lead responder, pare a cadência e siga a conversa. Se não responder em 14 dias, mande a mensagem de encerramento.',
      licao: 'cadencia',
    },
  },
  {
    id: 'teste',
    label: 'Teste da dor (print guardado)',
    alvo: 1,
    ajuda: {
      oque: 'Você manda mensagem no WhatsApp de um negócio como se fosse cliente, mede quanto tempo ele leva para responder e guarda o print. Isso vira a prova do problema na sua abordagem.',
      como: [
        'Escolha um negócio da lista que você ainda vai abordar.',
        'Mande uma pergunta comum de cliente, de preferência à noite ou no fim de semana.',
        'Anote o horário de envio e o da resposta (ou se não responderam).',
        'Tire print e guarde numa pasta "Testes da dor".',
        'Use o print na abordagem ou no follow-up do dia 2.',
      ],
      conta: 'Conta: mensagem enviada + print guardado. O teste pode terminar no dia seguinte (quando responderem), mas marque no dia em que enviou.',
      dica: 'Na abordagem, conte que foi um teste. O tom é de quem ajuda, nunca de "pegadinha".',
      licao: 'teste-dor',
    },
  },
  {
    id: 'estudo',
    label: '30–60 min de estudo / produto',
    ajuda: {
      oque: 'Tempo dedicado a melhorar como vendedor (aba Estudos) ou a melhorar o produto (LeadZero, demo, checklist de instalação).',
      como: [
        'Faça 1 ou 2 lições da aba Estudos e a "prática" proposta no fim de cada uma, ou',
        'Treine as objeções no flashcard da aba Estudos, ou',
        'Melhore a demo, o prompt do atendente ou o checklist de instalação.',
      ],
      conta: 'Conta: pelo menos 30 minutos focados. Concluir uma lição na aba Estudos marca esta meta automaticamente.',
      dica: 'Estude o que você vai usar AMANHÃ. Lição aplicada no dia seguinte fica; lição só lida some.',
      licao: 'consultiva',
    },
  },
  {
    id: 'conteudo',
    label: '1 conteúdo publicado',
    ajuda: {
      oque: 'Uma publicação que mostra seu trabalho para donos de negócio: story, post, vídeo curto ou um trecho da minissérie.',
      como: [
        'Escolha um tema: um teste da dor (sem expor o nome do negócio), uma demo gravada, uma dica rápida de atendimento, um bastidor de instalação.',
        'Grave ou escreva em até 15 minutos — feito é melhor que perfeito.',
        'Termine com uma chamada: "Quer ver como ficaria no seu negócio? Me chama."',
      ],
      conta: 'Conta: qualquer conteúdo publicado hoje, em qualquer rede.',
      dica: 'Conteúdo é prova social em escala: o dono que você abordar amanhã vai olhar seu perfil antes de responder.',
      licao: 'casos',
    },
  },
];

// Contadores extras (não contam para a ofensiva; alimentam as métricas).
export const EXTRAS = [
  {
    id: 'demos',
    label: 'Demos / diagnósticos',
    ajuda: 'Conte cada conversa de diagnóstico (perguntas SPIN) ou demonstração do atendente ao vivo. Meta da semana: 2 a 3.',
    licao: 'demo',
  },
  {
    id: 'propostas',
    label: 'Propostas enviadas',
    ajuda: 'Conte cada proposta apresentada ou enviada com preço. Meta da semana: 1.',
    licao: 'ancoragem',
  },
];

export const emptyDay = () => ({
  prospects: 0, followups: 0, teste: 0, estudo: false, conteudo: false, demos: 0, propostas: 0,
});

export const novoId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

// Exemplos em estágios diferentes da cadência, para a agenda já mostrar algo.
export function sampleClients(hoje, addDays) {
  const d = (n) => addDays(hoje, n);
  const h = (n, tipo, nota) => ({ id: novoId(), data: d(n), tipo, nota });
  const c = (o) => ({
    id: novoId(), contato: '', whatsapp: '', segmento: '', bairro: '', dor: '', notas: '',
    passo: 0, inicio: null, proximaAcao: null, historico: [], exemplo: true,
    fechadoEm: o.status === 'Fechado' ? o.data : null, canceladoEm: null,
    etapaMax: Math.max(STATUS.indexOf(o.status), (o.historico || []).some((x) => x.tipo === 'proposta') ? 2 : 0), ...o,
  });
  return [
    c({
      nome: 'Moto Center Rápido', contato: 'Seu Antônio', segmento: 'Oficina', pacote: 'Atendente IA', setup: 1000, mensalidade: 300,
      status: 'Fechado', data: d(-3), passo: 4, inicio: d(-12), dor: 1600,
      primeiroVencimento: d(2), diaVencimento: Number(d(2).slice(8, 10)) > 28 ? 28 : Number(d(2).slice(8, 10)), pagamentos: {},
      proximoContato: d(2), proximaAcao: 'Pós-venda: como está o atendente?',
      historico: [h(-12, 'abordagem', 'Visita presencial'), h(-10, 'demo', 'Gostou da demo'), h(-6, 'proposta', ''), h(-3, 'nota', 'Fechou! Pagou 50% do setup')],
      notas: 'Primeiro caso — pedir depoimento em vídeo depois de 1 mês.',
    }),
    c({
      nome: 'Clínica Sorriso Vivo', contato: 'Dra. Paula', segmento: 'Clínica', pacote: 'Completo', setup: 3000, mensalidade: 700,
      status: 'Proposta', data: d(-12), passo: 4, inicio: d(-12), dor: 3000, proximoContato: d(-3),
      historico: [h(-12, 'abordagem', ''), h(-11, 'followup', 'Mandei o print'), h(-9, 'demo', 'Recepcionista adorou'), h(-6, 'proposta', 'Vai falar com o sócio')],
    }),
    c({
      nome: 'Pet Shop Amigo Fiel', contato: 'Marcos', segmento: 'Pet shop', pacote: 'Atendente IA', setup: 1200, mensalidade: 400,
      status: 'Diagnóstico', data: d(-6), passo: 3, inicio: d(-6), dor: 1200, proximoContato: hoje,
      historico: [h(-6, 'abordagem', ''), h(-5, 'followup', ''), h(-3, 'demo', 'Perde muito pedido de banho no sábado')],
    }),
    c({
      nome: 'Oficina do Zé', contato: 'Zé', segmento: 'Oficina', pacote: 'Atendente IA', setup: 1000, mensalidade: 400,
      status: 'Lead', data: d(-1), passo: 1, inicio: d(-1), proximoContato: hoje,
      historico: [h(-1, 'abordagem', 'Respondeu "depois a gente vê"')],
    }),
    c({
      nome: 'Salão Bella', segmento: 'Salão / Estética', bairro: 'Centro', pacote: 'Presença', setup: 1500, mensalidade: 150,
      status: 'Lead', data: hoje, proximoContato: hoje,
    }),
  ];
}
