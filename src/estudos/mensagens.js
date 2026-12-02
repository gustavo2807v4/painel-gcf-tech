// Biblioteca de mensagens.
// Variáveis preenchidas automaticamente: {contato} {negocio} {dor} {pacote} {mensalidade} {setup} {vencimento}
// {segmento} {bairro} {meu_nome} {empresa}. Sem valor → aparece como [variavel] para você completar.
// Textos entre [colchetes] são para você preencher na hora (horários, números reais).

export const CATEGORIAS = [
  { id: 'abordagem', label: 'Abordagem' },
  { id: 'followup', label: 'Follow-up' },
  { id: 'demo', label: 'Demo' },
  { id: 'proposta', label: 'Proposta' },
  { id: 'objecoes', label: 'Objeções' },
  { id: 'posvenda', label: 'Pós-venda' },
  { id: 'cobranca', label: 'Cobrança' },
  { id: 'indicacao', label: 'Indicação' },
];

export const MENSAGENS = [
  // Abordagem
  {
    id: 'abordagem-1',
    cat: 'abordagem',
    titulo: 'Primeira mensagem (pergunta)',
    quando: 'Primeiro contato pelo WhatsApp. Objetivo: abrir conversa, não vender.',
    texto:
      'Oi, {contato}! Tudo certo? Vi a {negocio} no Google, parabéns pelas avaliações.\n\nUma pergunta rápida: quem responde o WhatsApp de vocês fora do horário? Pergunto porque trabalho justamente com isso aqui na região.',
  },
  {
    id: 'abordagem-teste',
    cat: 'abordagem',
    titulo: 'Primeira mensagem com o teste da dor',
    quando: 'Quando você já fez o teste da dor e tem o print.',
    texto:
      'Oi, {contato}! Tudo bem? Sou o {meu_nome}, da {empresa}.\n\nOntem às [hora] mandei uma mensagem pra vocês como cliente e a resposta veio [quando] (segue o print). Não é crítica — quase todo mundo que atende sozinho passa por isso.\n\nPosso te mostrar em 2 minutos como alguns negócios estão respondendo na hora, até de madrugada?',
  },
  {
    id: 'abordagem-presencial',
    cat: 'abordagem',
    titulo: 'Depois da visita presencial',
    quando: 'Mesmo dia da visita, para registrar o contato e marcar o próximo passo.',
    texto:
      'Oi, {contato}! Aqui é o {meu_nome}, que passou aí hoje na {negocio}. Obrigado pelo tempo!\n\nComo combinamos, salva meu número. Quando é um bom horário pra eu te mostrar a demo com o nome da {negocio}?',
  },
  // Follow-up (cadência)
  {
    id: 'teste-print',
    cat: 'followup',
    titulo: 'Dia 2 — o print do teste da dor',
    quando: 'Segundo contato da cadência. Leva a prova do problema.',
    texto:
      'Oi, {contato}! Lembra que comentei sobre o WhatsApp? Fiz um teste: mandei mensagem pra vocês às [hora] e a resposta veio [quando]. Segue o print.\n\nNesse tempo, o cliente geralmente já chamou outro lugar. Quer ver como resolver isso?',
  },
  {
    id: 'fu-demo',
    cat: 'followup',
    titulo: 'Dia 4 — oferecer a demo',
    quando: 'Terceiro contato. Convida para ver funcionando.',
    texto:
      'Oi, {contato}! Montei uma demonstração com o nome da {negocio}: você manda uma mensagem do seu celular e vê o atendente respondendo na hora.\n\nLeva 5 minutos. Prefere que eu passe aí ou te mostro por vídeo chamada?',
  },
  {
    id: 'fu-valor',
    cat: 'followup',
    titulo: 'Dia 10 — lembrete com algo útil',
    quando: 'Lembrete leve. Traz uma dica ou um caso, nunca "e aí, pensou?".',
    texto:
      'Oi, {contato}! Uma dica rápida, independente de fechar comigo: responder todas as avaliações do Google, inclusive as boas, ajuda a {negocio} a aparecer mais nas buscas.\n\nE se quiser retomar a conversa do atendente, é só me chamar. Abraço!',
  },
  {
    id: 'fu-pergunta',
    cat: 'followup',
    titulo: 'Descobrir a objeção real',
    quando: 'Depois de um "vou pensar" ou quando o lead some após a proposta.',
    texto:
      'Oi, {contato}! Só uma pergunta rápida pra eu não ficar te incomodando: o que ficou faltando pra decidir — o preço, se vai funcionar, ou o momento?',
  },
  {
    id: 'encerramento',
    cat: 'followup',
    titulo: 'Dia 14 — encerramento',
    quando: 'Último contato da cadência. Tira a pressão e deixa a porta aberta.',
    texto:
      'Oi, {contato}! Como não tive retorno, imagino que agora não seja o momento — tudo bem.\n\nVou parar de te mandar mensagem por aqui. Se algum dia o WhatsApp da {negocio} apertar, é só me chamar. Sucesso!',
  },
  // Demo
  {
    id: 'demo-confirmar',
    cat: 'demo',
    titulo: 'Confirmar a demo',
    quando: 'Na véspera ou no dia da demo marcada.',
    texto:
      'Oi, {contato}! Confirmando nossa conversa [dia/hora]. Já deixei a demo pronta com o nome da {negocio} — vai ser rápido, uns 10 minutos. Até lá!',
  },
  {
    id: 'demo-depois',
    cat: 'demo',
    titulo: 'Depois da demo',
    quando: 'Logo após mostrar a demo, para manter o ritmo.',
    texto:
      'Obrigado pelo tempo hoje, {contato}! Como você comentou que perde uns {dor} por mês com mensagens sem resposta, o atendente se paga se segurar só um ou dois clientes.\n\nTe mando a proposta ainda hoje. Fica bom?',
  },
  // Proposta
  {
    id: 'proposta',
    cat: 'proposta',
    titulo: 'Dia 7 — enviar a proposta',
    quando: 'Envio da proposta com o número da dor do cliente.',
    texto:
      'Oi, {contato}! Segue a proposta para a {negocio}:\n\n• Pacote {pacote}: o atendente responde seus clientes no WhatsApp 24h e você acompanha tudo num painel.\n• Instalação: {setup} (uma vez)\n• Mensalidade: {mensalidade}\n\nVocê comentou que perde cerca de {dor} por mês. Recuperando 1 ou 2 clientes, já se paga.\n\nConsigo instalar essa semana ou prefere a próxima?',
  },
  {
    id: 'proposta-piloto',
    cat: 'proposta',
    titulo: 'Proposta com piloto',
    quando: 'Para quem tem medo de não funcionar.',
    texto:
      'Oi, {contato}! Pensei numa forma sem risco pra você: instalo o atendente na {negocio} e você usa por 15 dias. Pra começar, só 50% da instalação.\n\nSe nesse tempo ele não segurar nenhum cliente que você teria perdido, a gente conversa. Topa?',
  },
  // Objeções
  {
    id: 'obj-caro',
    cat: 'objecoes',
    titulo: '"Tá caro"',
    quando: 'Responder sempre ligando o preço ao prejuízo que ELE falou.',
    texto:
      'Entendo, {contato}. Só pra comparar: você me disse que perde cerca de {dor} por mês com mensagens sem resposta. A mensalidade é {mensalidade}. Se o atendente segurar 1 ou 2 clientes por mês, já se pagou — o resto é lucro. Faz sentido olhar assim?',
  },
  {
    id: 'obj-robo',
    cat: 'objecoes',
    titulo: '"Meu cliente prefere falar com gente"',
    quando: 'Medo de parecer frio.',
    texto:
      'Concordo, {contato}, por isso ele não substitui você. Ele responde na hora o básico — preço, horário, agendamento — e te chama quando é algo que só você resolve. Entre uma resposta rápida e nenhuma resposta, o cliente sempre prefere a rápida.',
  },
  // Pós-venda
  {
    id: 'pos-dia3',
    cat: 'posvenda',
    titulo: 'Dia 3 depois da instalação',
    quando: 'Primeiro acompanhamento depois de fechar.',
    texto:
      'Oi, {contato}! Passando pra saber como está o atendente na {negocio}. Teve alguma conversa estranha ou pergunta que ele não soube responder? Me manda que eu ajusto hoje mesmo.',
  },
  {
    id: 'pos-relatorio',
    cat: 'posvenda',
    titulo: 'Relatório mensal',
    quando: 'Todo mês. Cliente que vê valor não cancela.',
    texto:
      'Oi, {contato}! Resumo de [mês] da {negocio}:\n\n• Conversas atendidas: [X]\n• Fora do horário: [Y]\n\nSugestão pro próximo mês: [melhoria]. Posso ajustar?',
  },
  // Cobrança
  {
    id: 'cobranca-lembrete',
    cat: 'cobranca',
    titulo: 'Lembrete antes do vencimento',
    quando: '1 a 3 dias antes do vencimento. Tom leve, de serviço.',
    texto:
      'Oi, {contato}! Passando só pra lembrar que a mensalidade do atendente da {negocio} ({mensalidade}) vence {vencimento}. Segue a chave PIX: [chave].\n\nQualquer coisa, estou por aqui!',
  },
  {
    id: 'cobranca-hoje',
    cat: 'cobranca',
    titulo: 'Vence hoje',
    quando: 'No dia do vencimento.',
    texto: 'Oi, {contato}! Hoje é o dia da mensalidade do atendente ({mensalidade}). PIX: [chave]. Obrigado!',
  },
  {
    id: 'cobranca-atraso',
    cat: 'cobranca',
    titulo: 'Atraso (educado)',
    quando: 'De 1 a 5 dias de atraso. Assuma que foi esquecimento.',
    texto:
      'Oi, {contato}, tudo bem? Acho que a mensalidade do atendente da {negocio} ({mensalidade}, vencimento {vencimento}) passou batido por aí. Consegue ver pra mim? PIX: [chave].\n\nSe já pagou, me manda o comprovante que eu dou baixa. Obrigado!',
  },
  {
    id: 'cobranca-atraso-2',
    cat: 'cobranca',
    titulo: 'Atraso maior (firme)',
    quando: 'Mais de 7 dias de atraso. Firme, sem perder a educação.',
    texto:
      'Oi, {contato}. A mensalidade de {vencimento} ({mensalidade}) segue em aberto. Preciso regularizar até [data] para manter o atendente funcionando normalmente. Posso te mandar o PIX de novo?',
  },
  {
    id: 'cobranca-obrigado',
    cat: 'cobranca',
    titulo: 'Confirmação de pagamento',
    quando: 'Logo depois de receber. Boa hora para lembrar o valor entregue.',
    texto: 'Recebido, {contato}! Obrigado. Este mês o atendente já respondeu [X] conversas da {negocio} — seguimos juntos!',
  },
  // Indicação
  {
    id: 'indicacao-pedir',
    cat: 'indicacao',
    titulo: 'Pedir indicação',
    quando: 'Logo depois de um elogio ou de um resultado bom.',
    texto:
      'Que bom que está ajudando, {contato}! Você conhece outro dono de negócio que também perde cliente no WhatsApp? Se puder me apresentar, eu cuido do resto.',
  },
  {
    id: 'indicacao-encaminhar',
    cat: 'indicacao',
    titulo: 'Mensagem pronta pro cliente encaminhar',
    quando: 'Mande para o cliente repassar a quem ele indicou.',
    texto:
      'Conheço o {meu_nome}, da {empresa}. Ele instalou um atendente automático no WhatsApp da {negocio} e está funcionando bem. Vale a pena conversar com ele.',
  },
  {
    id: 'depoimento',
    cat: 'indicacao',
    titulo: 'Pedir depoimento em vídeo',
    quando: 'Depois de 1 mês com resultado.',
    texto:
      'Oi, {contato}! Posso te pedir um favor? Um vídeo de 30 segundos no celular contando como está sendo o atendente na {negocio}. Isso me ajuda muito a mostrar o trabalho pra outros negócios da região. Pode ser?',
  },
];

export const msgPorId = (id) => MENSAGENS.find((m) => m.id === id);
