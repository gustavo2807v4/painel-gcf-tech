// Regras de cadência, contatos e preenchimento de mensagens.
import { STATUS, novoId } from './data';
import { addDays, brl } from './utils';
import { comCobranca, vencimentoPadrao } from './financeiro';

// Cadência do plano: dia 1 contato, 2 print, 4 demo, 7 proposta, 10 lembrete, 14 encerramento.
// offset = dias depois do primeiro contato.
export const CADENCIA = [
  { offset: 0, label: 'Primeiro contato', acao: 'Abordagem personalizada: abrir a conversa, não vender.', tipo: 'abordagem', msg: 'abordagem-1' },
  { offset: 1, label: 'Print do teste da dor', acao: 'Mande o print do teste da dor (faça o teste antes, se ainda não fez).', tipo: 'followup', msg: 'teste-print' },
  { offset: 3, label: 'Oferecer demo', acao: 'Ofereça mostrar a demo com o nome do negócio, em 5 minutos.', tipo: 'followup', msg: 'fu-demo' },
  { offset: 6, label: 'Enviar proposta', acao: 'Proposta com o número da dor que ele falou.', tipo: 'proposta', msg: 'proposta' },
  { offset: 9, label: 'Lembrete leve', acao: 'Traga algo útil: uma dica ou um caso. Nada de "e aí, pensou?".', tipo: 'followup', msg: 'fu-valor' },
  { offset: 13, label: 'Encerramento', acao: 'Mensagem de despedida: tira a pressão e deixa a porta aberta.', tipo: 'followup', msg: 'encerramento' },
];

export const SEGMENTOS = ['Oficina', 'Clínica', 'Salão / Estética', 'Pet shop', 'Loja', 'Restaurante', 'Outro'];

// meta = contador das metas diárias que sobe ao registrar esse tipo de contato.
export const TIPOS_CONTATO = [
  { id: 'abordagem', label: 'Abordagem', emoji: '👋', meta: 'prospects' },
  { id: 'followup', label: 'Follow-up', emoji: '🔁', meta: 'followups' },
  { id: 'teste', label: 'Teste da dor', emoji: '⏱️', meta: 'teste' },
  { id: 'demo', label: 'Demo / diagnóstico', emoji: '📱', meta: 'demos' },
  { id: 'proposta', label: 'Proposta', emoji: '📄', meta: 'propostas' },
  { id: 'posvenda', label: 'Pós-venda', emoji: '🌱', meta: null },
  { id: 'nota', label: 'Anotação', emoji: '📝', meta: null },
];
export const tipoContato = (id) => TIPOS_CONTATO.find((t) => t.id === id) || TIPOS_CONTATO[TIPOS_CONTATO.length - 1];

const FORA_DO_FUNIL = ['Fechado', 'Cancelado'];

export function passoAtual(c) {
  if (FORA_DO_FUNIL.includes(c.status)) return null;
  return CADENCIA[c.passo || 0] || null;
}

// Data sugerida para o próximo contato segundo a cadência.
export function sugerirProximo(c, today) {
  const p = passoAtual(c);
  if (!p) return null;
  if (!c.inicio) return today;
  const alvo = addDays(c.inicio, p.offset);
  return alvo > today ? alvo : addDays(today, 1);
}

export function rotuloProximo(c) {
  if (c.proximaAcao) return c.proximaAcao;
  const p = passoAtual(c);
  return p ? `Dia ${p.offset + 1} · ${p.label}` : 'Contato agendado';
}

export function msgDoProximo(c) {
  if (c.status === 'Fechado') return 'pos-dia3';
  return passoAtual(c)?.msg || 'fu-pergunta';
}

// Etapa mais avançada já alcançada (0 Lead … 3 Fechado). Alimenta o funil.
const idxEtapa = (status) => (status === 'Cancelado' ? -1 : STATUS.indexOf(status));
const comEtapa = (c) => ({ ...c, etapaMax: Math.max(c.etapaMax ?? 0, idxEtapa(c.status)) });

export const precisaNormalizar = (c) =>
  !Array.isArray(c.historico) || c.etapaMax === undefined || (c.status === 'Fechado' && !c.primeiroVencimento);

// Normaliza clientes salvos em versões anteriores do painel.
export function normCliente(c, today) {
  let x = c;
  if (!Array.isArray(x.historico)) {
    x = {
      contato: '', whatsapp: '', segmento: '', bairro: '', dor: '', notas: '',
      passo: 0, inicio: null, proximaAcao: null,
      proximoContato: FORA_DO_FUNIL.includes(x.status) ? null : today,
      ...x,
      historico: [],
    };
  }
  if (x.etapaMax === undefined) {
    const tipos = x.historico.map((h) => h.tipo);
    let e = Math.max(0, idxEtapa(x.status));
    if (tipos.includes('demo')) e = Math.max(e, 1);
    if (tipos.includes('proposta')) e = Math.max(e, 2);
    x = { ...x, etapaMax: e, fechadoEm: x.fechadoEm ?? (x.status === 'Fechado' ? x.data : null), canceladoEm: x.canceladoEm ?? null };
  }
  return comCobranca(x);
}

export function novoCliente(data, today) {
  const c = comEtapa({
    contato: '', whatsapp: '', segmento: '', bairro: '', dor: '', notas: '',
    passo: 0, inicio: null, proximaAcao: null, historico: [], fechadoEm: null, canceladoEm: null,
    ...data,
    id: novoId(),
  });
  c.proximoContato = FORA_DO_FUNIL.includes(c.status) ? null : today;
  return c.status === 'Fechado' ? aoMudarStatus({ ...c, status: 'Lead' }, 'Fechado', today) : c;
}

// Efeitos de mudar o status: fechar agenda o pós-venda; cancelar limpa a agenda.
// Também registra fechadoEm/canceladoEm, usados no gráfico de MRR mês a mês.
export function aoMudarStatus(c, status, today) {
  if (status === c.status) return c;
  if (status === 'Fechado') {
    // Novo fechamento (ou reativação depois de cancelar): cobrança recomeça 1 mês depois.
    const novoCiclo = !c.primeiroVencimento || c.canceladoEm;
    const pv = novoCiclo ? vencimentoPadrao(today) : c.primeiroVencimento;
    return comEtapa({
      ...c, status, data: today, fechadoEm: today, canceladoEm: null,
      primeiroVencimento: pv, diaVencimento: novoCiclo ? Number(pv.slice(8, 10)) : c.diaVencimento, pagamentos: c.pagamentos || {},
      proximoContato: addDays(today, 3), proximaAcao: 'Pós-venda: como está o atendente?',
    });
  }
  if (status === 'Cancelado') return { ...c, status, canceladoEm: today, proximoContato: null, proximaAcao: null };
  // Voltou para o funil (correção de um Fechado ou reativação de um Cancelado).
  const v = { ...c, status, proximaAcao: null, canceladoEm: null, fechadoEm: c.status === 'Fechado' ? null : c.fechadoEm ?? null };
  if (FORA_DO_FUNIL.includes(c.status)) v.proximoContato = sugerirProximo(v, today);
  return comEtapa(v);
}

// Registra um contato. Abordagem/follow-up/proposta avançam a cadência.
// proximo: data escolhida (undefined = sugerir pela cadência; null = sem próximo contato).
export function registrarContato(c, { tipo, nota = '', proximo }, today) {
  let { passo = 0, inicio, status } = c;
  if (!FORA_DO_FUNIL.includes(status) && passo < CADENCIA.length && ['abordagem', 'followup', 'proposta'].includes(tipo)) {
    if (!inicio) inicio = today;
    passo += 1;
  }
  if (tipo === 'proposta' && ['Lead', 'Diagnóstico'].includes(status)) status = 'Proposta';
  if (tipo === 'demo' && status === 'Lead') status = 'Diagnóstico';
  const base = comEtapa({ ...c, passo, inicio, status, proximaAcao: null });
  return {
    ...base,
    historico: [...(c.historico || []), { id: novoId(), data: today, tipo, nota: nota.trim() }],
    proximoContato: proximo !== undefined ? proximo || null : sugerirProximo(base, today),
  };
}

// ---------- WhatsApp e mensagens ----------

export function waLink(fone, texto = '') {
  let d = String(fone || '').replace(/\D/g, '');
  if (d && d.length <= 11) d = '55' + d;
  return `https://wa.me/${d}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
}

// "José da Silva" → "José"; "Dra. Paula Lima" → "Dra. Paula"; "Seu Zé" → "Seu Zé".
const TITULOS = /^(dr|dra|sr|sra|srta|seu|dona|prof|profa)\.?$/i;
export function primeiroNome(nome) {
  const p = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (!p.length) return '';
  return TITULOS.test(p[0]) && p[1] ? `${p[0]} ${p[1]}` : p[0];
}

export function preencher(texto, c, perfil = {}) {
  const v = {
    contato: primeiroNome(c?.contato),
    negocio: c?.nome,
    dor: Number(c?.dor) > 0 ? brl(c.dor) : null,
    pacote: c?.pacote,
    mensalidade: c ? brl(c.mensalidade) : null,
    setup: c ? brl(c.setup) : null,
    segmento: c?.segmento,
    bairro: c?.bairro,
    vencimento: c?.diaVencimento ? `dia ${c.diaVencimento}` : null,
    meu_nome: perfil.meuNome,
    empresa: perfil.empresa,
  };
  return texto.replace(/\{(\w+)\}/g, (_, k) => (v[k] ? String(v[k]) : `[${k}]`));
}

export async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const t = document.createElement('textarea');
    t.value = texto;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  }
}

// "hoje", "atrasado 2d", "em 3d"
export function prazo(data, today) {
  if (!data) return null;
  const dias = Math.round((new Date(data + 'T12:00') - new Date(today + 'T12:00')) / 86400000);
  if (dias === 0) return { txt: 'hoje', cor: 'bg-amber-400/15 text-amber-300' };
  if (dias < 0) return { txt: `atrasado ${-dias}d`, cor: 'bg-rose-500/15 text-rose-300' };
  if (dias === 1) return { txt: 'amanhã', cor: 'bg-zinc-700/60 text-zinc-300' };
  return { txt: `em ${dias}d`, cor: 'bg-zinc-700/60 text-zinc-400' };
}
