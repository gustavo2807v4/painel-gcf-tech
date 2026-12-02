// Item 7 — controle de pagamentos das mensalidades.
// Cada cliente fechado tem um dia de vencimento e um primeiro vencimento; cada mês ("competência")
// fica pago, pendente, vence hoje ou atrasado. O painel só registra; a cobrança automática
// (Asaas, PIX recorrente) é feita fora dele.
import { fechouEm, somaMes } from './analise';
import { addDays, startOfMonth } from './utils';

const pad = (n) => String(n).padStart(2, '0');
export const diaValido = (d) => Math.min(28, Math.max(1, Number(d) || 1));

// Primeiro vencimento padrão: 1 mês depois do fechamento, no mesmo dia (máx. dia 28).
export function vencimentoPadrao(dataFechamento) {
  const dia = diaValido(Number(dataFechamento.slice(8, 10)));
  return `${somaMes(dataFechamento, 1).slice(0, 8)}${pad(dia)}`;
}

// Garante os campos de cobrança num cliente que fechou.
export function comCobranca(c) {
  const f = fechouEm(c);
  if (!f || c.primeiroVencimento) return { pagamentos: {}, ...c };
  const pv = vencimentoPadrao(f);
  return { pagamentos: {}, ...c, primeiroVencimento: pv, diaVencimento: Number(pv.slice(8, 10)) };
}

// Competências do primeiro vencimento até o mês atual (ou até o cancelamento).
export function competencias(c, today) {
  if (!fechouEm(c) || !c.primeiroVencimento) return [];
  const dia = diaValido(c.diaVencimento ?? c.primeiroVencimento.slice(8, 10));
  const fimMes = addDays(somaMes(today, 1), -1);
  const lista = [];
  for (let m = startOfMonth(c.primeiroVencimento), i = 0; i < 120; m = somaMes(m, 1), i++) {
    const venc = `${m.slice(0, 8)}${pad(dia)}`;
    if (venc < c.primeiroVencimento) continue;
    if (venc > fimMes) break;
    if (c.canceladoEm && venc > c.canceladoEm) break;
    const mes = m.slice(0, 7);
    const pg = c.pagamentos?.[mes];
    const status = pg ? 'pago' : venc < today ? 'atrasado' : venc === today ? 'hoje' : 'pendente';
    lista.push({ mes, vencimento: venc, status, valor: pg?.valor ?? (Number(c.mensalidade) || 0), pagoEm: pg?.pagoEm || null });
  }
  return lista;
}

export const STATUS_PG = {
  pago: { label: 'Pago', cor: 'bg-emerald-500/15 text-emerald-300', icone: '✓' },
  pendente: { label: 'A vencer', cor: 'bg-zinc-700/60 text-zinc-300', icone: '○' },
  hoje: { label: 'Vence hoje', cor: 'bg-amber-400/15 text-amber-300', icone: '!' },
  atrasado: { label: 'Atrasado', cor: 'bg-rose-500/15 text-rose-300', icone: '⚠' },
};

export function diasAtraso(venc, today) {
  return Math.round((new Date(today + 'T12:00') - new Date(venc + 'T12:00')) / 86400000);
}

export function resumoFinanceiro(clients, today) {
  const mesAtual = today.slice(0, 7);
  let recebidoMes = 0;
  let aReceberMes = 0;
  let emAtraso = 0;
  const atrasados = [];
  const doMes = [];
  for (const c of clients) {
    for (const [, p] of Object.entries(c.pagamentos || {})) if (p.pagoEm?.slice(0, 7) === mesAtual) recebidoMes += Number(p.valor) || 0;
    for (const k of competencias(c, today)) {
      if (k.status === 'atrasado') {
        emAtraso += k.valor;
        atrasados.push({ c, k, dias: diasAtraso(k.vencimento, today) });
      }
      if (k.mes === mesAtual) {
        doMes.push({ c, k });
        if (k.status !== 'pago') aReceberMes += k.valor;
      }
    }
  }
  atrasados.sort((a, b) => b.dias - a.dias);
  doMes.sort((a, b) => a.k.vencimento.localeCompare(b.k.vencimento));
  const proximos = doMes.filter(({ k }) => k.status === 'hoje' || (k.status === 'pendente' && k.vencimento <= addDays(today, 3)));
  return { recebidoMes, aReceberMes, emAtraso, atrasados, doMes, proximos };
}
