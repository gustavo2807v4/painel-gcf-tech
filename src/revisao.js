// Item 6 — dados da revisão semanal (sexta).
import { fechouEm, mrrEm } from './analise';
import { resumoFinanceiro } from './financeiro';
import { addDays, parseKey, somaPeriodo, startOfWeek } from './utils';

export const METAS_SEMANA = { prospects: 25, demos: 2, propostas: 1 };

// Semana que a revisão deve cobrir hoje: sexta a domingo → esta semana; segunda → a passada, se pendente.
export function semanaParaRevisar(revisoes, today) {
  const wd = parseKey(today).getDay();
  const esta = startOfWeek(today);
  const passada = addDays(esta, -7);
  if ([5, 6, 0].includes(wd) && !revisoes[esta]) return esta;
  if (wd === 1 && !revisoes[passada]) return passada;
  return null;
}

// Foco a mostrar no Início: o da revisão da semana passada (ou o desta, se já revisada no fim de semana).
export function focoAtual(revisoes, today) {
  const esta = startOfWeek(today);
  const r = revisoes[esta]?.foco ? revisoes[esta] : revisoes[addDays(esta, -7)];
  return r?.foco ? { foco: r.foco, semana: revisoes[esta]?.foco ? esta : addDays(esta, -7) } : null;
}

export function dadosDaSemana({ semana, today, clients, history, estudos }) {
  const fim = addDays(semana, 6) < today ? addDays(semana, 6) : today;
  const t = somaPeriodo(history, semana, fim);
  const naSemana = (d) => d && d >= semana && d <= fim;
  const fechados = clients.filter((c) => naSemana(fechouEm(c)));
  const licoes = Object.values(estudos?.feitas || {}).filter(naSemana).length;
  const mrrInicio = mrrEm(clients, addDays(semana, -1));
  const mrrFim = mrrEm(clients, fim);

  const noFunil = clients.filter((c) => ['Lead', 'Diagnóstico', 'Proposta'].includes(c.status));
  const avancaram = clients.filter(
    (c) => naSemana(fechouEm(c)) || (c.historico || []).some((h) => naSemana(h.data) && ['demo', 'proposta'].includes(h.tipo))
  );
  const ultimoContato = (c) => (c.historico || []).reduce((m, h) => (h.data > m ? h.data : m), '');
  const esfriaram = noFunil.filter((c) => {
    if (c.proximoContato && c.proximoContato < today) return true;
    const u = ultimoContato(c);
    return !c.proximoContato && u && u < addDays(today, -7);
  });
  const fin = resumoFinanceiro(clients, today);

  return {
    semana, fim, t, fechados, licoes, mrrInicio, mrrFim,
    avancaram, esfriaram, cobrar: fin.atrasados,
  };
}

export const PERGUNTAS = [
  { id: 'vitoria', label: '🏆 Vitória da semana', dica: 'Qualquer avanço conta: uma demo boa, um "não" que você aguentou, uma lição aplicada.' },
  { id: 'travou', label: '🧱 O que travou?', dica: 'Onde o funil parou? Faltou abordagem, demo, coragem de pedir o fechamento?' },
  { id: 'objecao', label: '🛡️ Objeção que mais ouvi', dica: 'Treine a resposta dela no flashcard da aba Estudos.' },
  { id: 'aprendi', label: '💡 O que aprendi', dica: 'Uma frase que funcionou, um erro que não vou repetir.' },
  { id: 'foco', label: '🎯 Foco da próxima semana', dica: 'Uma coisa só. Ela aparece no Início durante a semana toda.' },
];
