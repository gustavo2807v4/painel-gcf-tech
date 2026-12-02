import { useRef } from 'react';
import { METAS, STATUS, STATUS_COR } from '../data';
import { brl, somaPeriodo, startOfMonth, startOfWeek } from '../utils';
import Icon from './Icon';
import Growth from './Growth';

const LINHAS = [
  { id: 'prospects', label: 'Prospects contatados', meta: { semana: 25 } },
  { id: 'followups', label: 'Follow-ups', meta: { semana: 15 } },
  { id: 'teste', label: 'Testes da dor', meta: { semana: 5 } },
  { id: 'demos', label: 'Demos / diagnósticos', meta: { semana: 3 } },
  { id: 'propostas', label: 'Propostas', meta: { semana: 1 } },
  { id: 'completos', label: 'Dias com metas 100%' },
];

function Periodo({ titulo, tot, periodo }) {
  return (
    <div className="card">
      <p className="card-title mb-3">{titulo}</p>
      <ul className="space-y-2.5">
        {LINHAS.map((l) => {
          const meta = l.meta?.[periodo];
          const pct = meta ? Math.min(100, (tot[l.id] / meta) * 100) : null;
          return (
            <li key={l.id}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-zinc-300">{l.label}</span>
                <span className="font-bold tabular-nums">
                  {tot[l.id]}
                  {meta && <span className="text-xs font-normal text-zinc-500">/{meta}</span>}
                </span>
              </div>
              {pct !== null && (
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-zinc-800">
                  <div className={`h-full rounded-full ${pct >= 100 ? 'bg-emerald-400' : 'bg-amber-400'}`} style={{ width: `${pct}%` }} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const ABAS = [
  ['crescimento', 'Crescimento'],
  ['financeiro', 'Financeiro'],
  ['revisoes', 'Revisões'],
  ['ajustes', 'Ajustes'],
];

export default function Metrics({ today, history, clients, store, onImport, onClearExamples, onReset, aba, setAba, financeiro, revisoes, ajustes }) {
  const fileRef = useRef(null);
  const semana = somaPeriodo(history, startOfWeek(today), today);
  const mes = somaPeriodo(history, startOfMonth(today), today);

  const inicioMes = startOfMonth(today);
  const ativos = clients.filter((c) => c.status === 'Fechado');
  const mrr = ativos.reduce((s, c) => s + (Number(c.mensalidade) || 0), 0);
  const ticket = ativos.length ? mrr / ativos.length : 0;
  const fechadosMes = ativos.filter((c) => c.data >= inicioMes && c.data <= today).length;
  const temExemplos = clients.some((c) => c.exemplo);

  const exportar = () => {
    const blob = new Blob([JSON.stringify({ app: 'painel-gcf-tech', versao: 1, exportadoEm: today, ...store }, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `painel-gcf-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (!Array.isArray(d.clients)) throw new Error('arquivo sem lista de clientes');
      if (confirm('Substituir os dados atuais pelos do backup?')) onImport(d);
    } catch (err) {
      alert('Não consegui ler o backup: ' + err.message);
    }
  };

  return (
    <section className="space-y-4">
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
        <div className="flex min-w-max rounded-xl bg-zinc-900 p-1 ring-1 ring-white/5">
          {ABAS.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setAba(id)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${aba === id ? 'bg-amber-400 text-zinc-950' : 'text-zinc-400'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {aba === 'financeiro' && financeiro}
      {aba === 'revisoes' && revisoes}

      {aba === 'crescimento' && (
      <>
      <Growth clients={clients} history={history} today={today} />

      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="card-title">Ticket médio</p>
          <p className="mt-1 text-2xl font-bold text-amber-300">{brl(ticket)}</p>
          <p className="mt-0.5 text-xs text-zinc-500">meta do plano: R$400</p>
        </div>
        <div className="card">
          <p className="card-title">Fechados no mês</p>
          <p className="mt-1 text-2xl font-bold">{fechadosMes}</p>
          <p className="mt-0.5 text-xs text-zinc-500">meta: 1 a 2 por mês</p>
        </div>
      </div>


      <div className="grid gap-3 sm:grid-cols-2">
        <Periodo titulo="Esta semana" tot={semana} periodo="semana" />
        <Periodo titulo="Este mês" tot={mes} periodo="mes" />
      </div>

      <div className="card">
        <p className="card-title mb-3">Pipeline</p>
        <div className="space-y-2">
          {STATUS.map((s) => {
            const n = clients.filter((c) => c.status === s).length;
            const max = Math.max(1, ...STATUS.map((x) => clients.filter((c) => c.status === x).length));
            return (
              <div key={s} className="flex items-center gap-3">
                <span className={`w-24 shrink-0 rounded-full px-2 py-0.5 text-center text-[11px] font-semibold ${STATUS_COR[s]}`}>{s}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
                  <div className="h-full rounded-full bg-zinc-400/60" style={{ width: `${(n / max) * 100}%` }} />
                </div>
                <span className="w-6 text-right text-sm font-bold tabular-nums">{n}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          Travou? O furo está na prospecção diária — volte para as {METAS[0].alvo} abordagens por dia.
        </p>
      </div>
      </>
      )}

      {aba === 'ajustes' && ajustes}
      {aba === 'ajustes' && (
      <div className="card space-y-3">
        <div>
          <p className="card-title">💾 Dados deste aparelho</p>
          <p className="mt-1 text-xs text-zinc-500">Tudo fica salvo neste aparelho. Sem a nuvem, exporte um backup de vez em quando.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={exportar}>
            <Icon name="download" className="h-4 w-4" /> Exportar
          </button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" className="h-4 w-4" /> Importar
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importar} />
          {temExemplos && (
            <button className="btn-ghost col-span-2" onClick={() => confirm('Remover os clientes de exemplo?') && onClearExamples()}>
              Remover clientes de exemplo
            </button>
          )}
          <button
            className="btn col-span-2 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
            onClick={() => confirm('Apagar TODOS os clientes, metas e recompensas? Não dá pra desfazer.') && onReset()}
          >
            <Icon name="trash" className="h-4 w-4" /> Zerar tudo
          </button>
        </div>
      </div>
      )}
    </section>
  );
}
