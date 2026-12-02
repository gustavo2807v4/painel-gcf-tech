// Cálculos do item 5: MRR mês a mês, ritmo de fechamento, projeção e funil.
import { META_MRR } from './data';
import { addDays, dateKey, parseKey, somaPeriodo, startOfMonth } from './utils';

export const somaMes = (k, n) => {
  const d = parseKey(startOfMonth(k));
  d.setMonth(d.getMonth() + n);
  return dateKey(d);
};
const fimDoMes = (k) => addDays(somaMes(k, 1), -1);
const diasEntre = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
export const nomeMes = (k) => parseKey(k).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const mesAno = (k) => `${cap(parseKey(k).toLocaleDateString('pt-BR', { month: 'long' }))} de ${k.slice(0, 4)}`;

export const fechouEm = (c) => c.fechadoEm || (c.status === 'Fechado' ? c.data : null);
export const ativoEm = (c, k) => {
  const f = fechouEm(c);
  return !!f && f <= k && (!c.canceladoEm || c.canceladoEm > k);
};
export const mrrEm = (clients, k) => clients.filter((c) => ativoEm(c, k)).reduce((s, c) => s + (Number(c.mensalidade) || 0), 0);

// MRR no fim de cada mês (o mês atual vai até hoje).
export function serieMrr(clients, today, meses = 6) {
  const inicio = somaMes(today, -(meses - 1));
  return Array.from({ length: meses }, (_, i) => {
    const mes = somaMes(inicio, i);
    const fim = i === meses - 1 ? today : fimDoMes(mes);
    return { mes, mrr: mrrEm(clients, fim), clientes: clients.filter((c) => ativoEm(c, fim)).length };
  });
}

// Clientes fechados por mês nos últimos 90 dias (ou desde o primeiro fechamento).
export function ritmo(clients, today) {
  const datas = clients.map(fechouEm).filter((d) => d && d <= today).sort();
  if (!datas.length) return { porMes: 0, fechados: 0, dias: 0 };
  const desde = addDays(today, -89);
  const inicio = datas[0] > desde ? datas[0] : desde;
  const dias = Math.max(30, diasEntre(inicio, today) + 1);
  const fechados = datas.filter((d) => d >= inicio).length;
  return { porMes: fechados / (dias / 30), fechados, dias };
}

export function projecao(clients, today) {
  const mrr = mrrEm(clients, today);
  const ativos = clients.filter((c) => ativoEm(c, today)).length;
  const ticket = ativos ? mrr / ativos : 400;
  const r = ritmo(clients, today);
  const falta = Math.max(0, META_MRR - mrr);
  const faltamClientes = Math.ceil(falta / ticket);
  const meses = r.porMes > 0 && falta > 0 ? faltamClientes / r.porMes : null;
  const pontos = [];
  if (meses !== null) {
    for (let k = 1; k <= Math.min(9, Math.ceil(meses)); k++) {
      pontos.push({ mes: somaMes(today, k), mrr: Math.round(mrr + r.porMes * ticket * k), projetado: true });
    }
  }
  return { mrr, ativos, ticket, ritmo: r, falta, faltamClientes, meses, pontos, mesMeta: meses !== null ? somaMes(today, Math.ceil(meses)) : null };
}

// Funil: quantos clientes chegaram a cada etapa (inclui os que depois cancelaram).
export const ETAPAS_FUNIL = ['Leads', 'Diagnóstico / demo', 'Proposta', 'Fechado'];
export function funil(clients) {
  const etapa = (c) => Math.max(c.etapaMax ?? 0, fechouEm(c) ? 3 : 0);
  return ETAPAS_FUNIL.map((label, i) => ({ label, n: clients.filter((c) => etapa(c) >= i).length }));
}

// Atividade dos últimos 30 dias → resultado.
export function atividade30(history, clients, today) {
  const de = addDays(today, -29);
  const t = somaPeriodo(history, de, today);
  return {
    prospects: t.prospects,
    demos: t.demos,
    propostas: t.propostas,
    fechados: clients.filter((c) => {
      const f = fechouEm(c);
      return f && f >= de && f <= today;
    }).length,
  };
}

export const DIAS_UTEIS_MES = 22;
export const LEADS_POR_CLIENTE_PLANO = 10; // "Se 1 a cada 10 fecha" — estimativa do plano
