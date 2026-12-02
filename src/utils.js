import { METAS, emptyDay } from './data';

export const brl = (n) =>
  (Number(n) || 0).toLocaleString('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 2,
  });

const pad = (n) => String(n).padStart(2, '0');
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (k, n) => {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return dateKey(d);
};
export const fmtData = (k) =>
  k ? parseKey(k).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '') : '';

// Semana começa na segunda.
export const startOfWeek = (k) => addDays(k, -((parseKey(k).getDay() + 6) % 7));
export const startOfMonth = (k) => k.slice(0, 8) + '01';

export const dia = (history, k) => ({ ...emptyDay(), ...(history[k] || {}) });

export const metaFeita = (m, entry) => (m.alvo ? (Number(entry[m.id]) || 0) >= m.alvo : !!entry[m.id]);
export const diaCompleto = (entry) => !!entry && METAS.every((m) => metaFeita(m, { ...emptyDay(), ...entry }));

const fimDeSemana = (k) => [0, 6].includes(parseKey(k).getDay());

// Ofensiva = dias seguidos cumprindo todas as metas.
// - Hoje ainda em andamento não quebra a sequência.
// - Metas são de dias úteis: sábado/domingo sem metas não zeram (mas contam se cumpridos).
export function ofensiva(history, hoje) {
  let k = diaCompleto(history[hoje]) ? hoje : addDays(hoje, -1);
  let n = 0;
  for (let i = 0; i < 3660; i++, k = addDays(k, -1)) {
    if (diaCompleto(history[k])) n++;
    else if (!fimDeSemana(k)) break;
  }
  return n;
}

export function recorde(history, hoje) {
  const keys = Object.keys(history).sort();
  if (!keys.length) return 0;
  let best = 0;
  let cur = 0;
  for (let k = keys[0]; k <= hoje; k = addDays(k, 1)) {
    if (diaCompleto(history[k])) best = Math.max(best, ++cur);
    else if (!fimDeSemana(k) && k !== hoje) cur = 0;
  }
  return best;
}

export function somaPeriodo(history, de, ate) {
  const tot = { prospects: 0, followups: 0, teste: 0, demos: 0, propostas: 0, estudo: 0, conteudo: 0, completos: 0 };
  for (const [k, e] of Object.entries(history)) {
    if (k < de || k > ate) continue;
    const x = { ...emptyDay(), ...e };
    for (const f of ['prospects', 'followups', 'teste', 'demos', 'propostas']) tot[f] += Number(x[f]) || 0;
    if (x.estudo) tot.estudo++;
    if (x.conteudo) tot.conteudo++;
    if (diaCompleto(x)) tot.completos++;
  }
  return tot;
}
