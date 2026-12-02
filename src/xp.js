// Item 8 — XP, patentes e medalhas de esforço.
// Tudo é calculado a partir dos dados que já existem (histórico diário, clientes, estudos, revisões),
// então nunca fica fora de sincronia e não dá pra "farmar" XP sem fazer a atividade.
import { fechouEm } from './analise';
import { emptyDay } from './data';
import { diaCompleto, recorde, startOfWeek } from './utils';
import { TODAS_LICOES, OBJECOES } from './estudos/conteudo';

export const XP_POR = {
  prospects: 10,
  followups: 5,
  teste: 10,
  demos: 25,
  propostas: 30,
  diaCompleto: 20,
  fechado: 200,
  licao: 15,
  revisao: 50,
  objecao: 5,
};

// Patentes (você vem do Exército 😉). xp = mínimo para chegar nela.
export const PATENTES = [
  { nome: 'Recruta', xp: 0, emoji: '🪖' },
  { nome: 'Soldado', xp: 300, emoji: '🎖️' },
  { nome: 'Cabo', xp: 800, emoji: '🎖️' },
  { nome: 'Sargento', xp: 1600, emoji: '🎖️' },
  { nome: 'Subtenente', xp: 2800, emoji: '🎖️' },
  { nome: 'Tenente', xp: 4500, emoji: '⭐' },
  { nome: 'Capitão', xp: 7000, emoji: '⭐' },
  { nome: 'Major', xp: 10000, emoji: '⭐' },
  { nome: 'Coronel', xp: 14000, emoji: '🌟' },
  { nome: 'General', xp: 20000, emoji: '👑' },
];

function totais({ history, clients, estudos, revisoes, de, ate }) {
  const t = { prospects: 0, followups: 0, teste: 0, demos: 0, propostas: 0, diasCompletos: 0 };
  for (const [k, e] of Object.entries(history)) {
    if ((de && k < de) || (ate && k > ate)) continue;
    const x = { ...emptyDay(), ...e };
    for (const f of ['prospects', 'followups', 'teste', 'demos', 'propostas']) t[f] += Number(x[f]) || 0;
    if (diaCompleto(x)) t.diasCompletos++;
  }
  const noPeriodo = (d) => d && (!de || d >= de) && (!ate || d <= ate);
  t.fechados = clients.filter((c) => noPeriodo(fechouEm(c))).length;
  t.licoes = Object.values(estudos?.feitas || {}).filter(noPeriodo).length;
  t.revisoes = Object.entries(revisoes || {}).filter(([, r]) => noPeriodo(r.feitaEm)).length;
  t.objecoes = de ? 0 : Object.values(estudos?.objecoes || {}).filter((v) => v === 'sei').length;
  return t;
}

const xpDe = (t) =>
  t.prospects * XP_POR.prospects +
  t.followups * XP_POR.followups +
  t.teste * XP_POR.teste +
  t.demos * XP_POR.demos +
  t.propostas * XP_POR.propostas +
  t.diasCompletos * XP_POR.diaCompleto +
  t.fechados * XP_POR.fechado +
  t.licoes * XP_POR.licao +
  t.revisoes * XP_POR.revisao +
  t.objecoes * XP_POR.objecao;

export function calcularXp(dados, today) {
  const t = totais(dados);
  const xp = xpDe(t);
  const semana = xpDe(totais({ ...dados, de: startOfWeek(today), ate: today }));
  const hoje = xpDe(totais({ ...dados, de: today, ate: today }));
  let i = PATENTES.findLastIndex((p) => xp >= p.xp);
  if (i < 0) i = 0;
  const atual = PATENTES[i];
  const prox = PATENTES[i + 1] || null;
  const pct = prox ? ((xp - atual.xp) / (prox.xp - atual.xp)) * 100 : 100;
  return { xp, semana, hoje, totais: t, patente: atual, nivel: i + 1, prox, pct, melhorOfensiva: recorde(dados.history, today) };
}

// Medalhas de esforço: grupos com degraus. "valor" lê dos totais.
export const MEDALHAS = [
  { id: 'prospects', grupo: 'Abordagens', emoji: '👋', degraus: [1, 50, 100, 250, 500, 1000], valor: (t) => t.prospects },
  { id: 'followups', grupo: 'Follow-ups', emoji: '🔁', degraus: [10, 50, 150, 400], valor: (t) => t.followups },
  { id: 'teste', grupo: 'Testes da dor', emoji: '⏱️', degraus: [1, 10, 30, 100], valor: (t) => t.teste },
  { id: 'demos', grupo: 'Demos', emoji: '📱', degraus: [1, 10, 25, 50], valor: (t) => t.demos },
  { id: 'propostas', grupo: 'Propostas', emoji: '📄', degraus: [1, 10, 25, 50], valor: (t) => t.propostas },
  { id: 'ofensiva', grupo: 'Ofensiva', emoji: '🔥', degraus: [3, 7, 14, 30, 60], valor: (t, x) => x.melhorOfensiva, sufixo: 'dias seguidos' },
  { id: 'licoes', grupo: 'Estudos', emoji: '📚', degraus: [1, 10, TODAS_LICOES.length], valor: (t) => t.licoes, sufixo: 'lições' },
  { id: 'objecoes', grupo: 'Objeções', emoji: '🛡️', degraus: [3, OBJECOES.length], valor: (t) => t.objecoes, sufixo: 'dominadas' },
  { id: 'revisoes', grupo: 'Revisões', emoji: '📋', degraus: [1, 4, 12, 26], valor: (t) => t.revisoes, sufixo: 'semanas' },
];

export function medalhas(x) {
  return MEDALHAS.map((m) => {
    const v = m.valor(x.totais, x);
    const nivel = m.degraus.filter((d) => v >= d).length;
    const prox = m.degraus[nivel] ?? null;
    return { ...m, v, nivel, prox, completo: nivel === m.degraus.length };
  });
}

// Chaves "grupo:degrau" já conquistadas — usadas para avisar das novas.
export const chavesMedalhas = (lista) => lista.flatMap((m) => m.degraus.slice(0, m.nivel).map((d) => `${m.id}:${d}`));

export const COR_DEGRAU = ['bg-zinc-800 text-zinc-500', 'bg-orange-900/50 text-orange-300', 'bg-zinc-500/25 text-zinc-200', 'bg-amber-500/25 text-amber-200', 'bg-cyan-400/20 text-cyan-200', 'bg-violet-400/25 text-violet-200', 'bg-rose-400/25 text-rose-200'];

