import { META_CLIENTES, META_MRR, PLACAS } from '../data';
import { brl, startOfMonth } from '../utils';

export default function Dashboard({ clients, today, onVerPlacas }) {
  const ativos = clients.filter((c) => c.status === 'Fechado');
  const mrr = ativos.reduce((s, c) => s + (Number(c.mensalidade) || 0), 0);
  const pct = Math.min(100, (mrr / META_MRR) * 100);
  const falta = Math.max(0, META_MRR - mrr);
  const batida = mrr >= META_MRR;

  // Setup entra no caixa quando fecha — cancelado depois não devolve o setup.
  const inicioMes = startOfMonth(today);
  const setupMes = clients
    .filter((c) => (c.status === 'Fechado' || c.status === 'Cancelado') && c.data >= inicioMes && c.data <= today)
    .reduce((s, c) => s + (Number(c.setup) || 0), 0);

  const proxima = PLACAS.find((p) => ativos.length < p.n);
  const atual = [...PLACAS].reverse().find((p) => ativos.length >= p.n);

  return (
    <section className="space-y-3">
      {/* MRR — elemento de maior destaque */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/25 bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950/40 p-5 shadow-2xl shadow-amber-500/10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-500/15 blur-3xl" />
        <p className="card-title">Receita recorrente (MRR)</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <p className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            <span className="gold-text">{brl(mrr)}</span>
            <span className="text-base font-medium text-zinc-500">/mês</span>
          </p>
          <p className="pb-1 text-right text-2xl font-bold text-amber-300">{Math.floor(pct)}%</p>
        </div>

        <div className="relative mt-4 h-5 overflow-hidden rounded-full bg-zinc-800/80 ring-1 ring-white/5">
          <div
            className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 shadow-[0_0_18px_rgba(251,191,36,0.55)] transition-[width] duration-1000 ease-out"
            style={{ width: `${Math.max(pct, mrr > 0 ? 3 : 0)}%` }}
          >
            <div className="absolute inset-y-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          </div>
          {[25, 50, 75].map((m) => (
            <div key={m} className="absolute inset-y-0 w-px bg-white/10" style={{ left: `${m}%` }} />
          ))}
        </div>

        <div className="mt-2 flex justify-between text-xs text-zinc-400">
          <span>{batida ? '🎉 Meta batida!' : `Faltam ${brl(falta)}`}</span>
          <span>Meta {brl(META_MRR)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="card-title">Clientes ativos</p>
          <p className="mt-1 text-3xl font-bold">
            {ativos.length}
            <span className="text-lg font-medium text-zinc-500">/{META_CLIENTES}</span>
          </p>
          <div className="mt-2 flex gap-1">
            {Array.from({ length: META_CLIENTES }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${i < ativos.length ? 'bg-amber-400' : 'bg-zinc-800'}`}
              />
            ))}
          </div>
        </div>
        <div className="card">
          <p className="card-title">Setup no mês</p>
          <p className="mt-1 text-3xl font-bold text-emerald-300">{brl(setupMes)}</p>
          <p className="mt-1 text-xs text-zinc-500">caixa extra, fora a mensalidade</p>
        </div>
      </div>

      {proxima && (
        <button onClick={onVerPlacas} className="card flex w-full items-center gap-3 text-left transition hover:border-amber-400/30">
          <span className="text-3xl grayscale-[60%]">{proxima.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-zinc-400">
              {atual ? (
                <>
                  Placa atual: <span className="text-zinc-200">{atual.emoji} {atual.nome}</span> · Próxima:
                </>
              ) : (
                'Próxima placa:'
              )}
            </p>
            <p className="truncate font-semibold">{proxima.nome}</p>
            <p className="text-xs text-amber-300/90">
              Falta{proxima.n - ativos.length > 1 ? 'm' : ''} {proxima.n - ativos.length} cliente
              {proxima.n - ativos.length > 1 ? 's' : ''}
            </p>
          </div>
          <span className="text-zinc-600">›</span>
        </button>
      )}
    </section>
  );
}
