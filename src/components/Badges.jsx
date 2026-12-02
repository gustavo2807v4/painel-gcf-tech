import { PLACAS } from '../data';
import { brl } from '../utils';
import Icon from './Icon';

function Placa({ p, ativos, recompensa, onRecompensa }) {
  const on = ativos >= p.n;
  const falta = p.n - ativos;
  const pct = Math.min(100, (ativos / p.n) * 100);
  const big = p.principal;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 transition ${big ? 'col-span-2' : ''} ${
        on
          ? big
            ? 'border-amber-400/60 bg-gradient-to-br from-amber-900/50 via-zinc-900 to-orange-900/30 shadow-[0_0_40px_rgba(245,158,11,0.25)]'
            : 'border-amber-400/30 bg-gradient-to-br from-zinc-900 to-amber-950/40 shadow-[0_0_24px_rgba(245,158,11,0.12)]'
          : big
            ? 'border-amber-400/25 border-dashed bg-zinc-900/60'
            : 'border-white/5 bg-zinc-900/40'
      }`}
    >
      {on && <div className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/10 to-transparent" />}

      <div className={`flex ${big ? 'items-center gap-4' : 'flex-col gap-2'}`}>
        <div className="relative shrink-0">
          <span
            className={`block leading-none transition ${big ? 'text-6xl' : 'text-4xl'} ${
              on ? 'animate-float drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]' : 'opacity-25 grayscale'
            }`}
          >
            {p.emoji}
          </span>
          {!on && (
            <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-zinc-800 text-zinc-400 ring-2 ring-zinc-900">
              <Icon name="lock" className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          {big && <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400">★ Meta principal</p>}
          <p className={`font-bold leading-tight ${big ? 'text-xl' : 'text-sm'} ${on ? '' : 'text-zinc-400'}`}>{p.nome}</p>
          <p className="mt-0.5 text-xs text-zinc-500">
            {p.n} cliente{p.n > 1 ? 's' : ''} · ~{brl(p.mrr)}/mês
          </p>
          {big && <p className="mt-1 text-sm text-zinc-300">{p.desc}</p>}
        </div>
      </div>

      {!big && <p className={`mt-2 text-xs leading-snug ${on ? 'text-zinc-300' : 'text-zinc-500'}`}>{p.desc}</p>}

      {on ? (
        <p className="mt-2 text-xs font-semibold text-emerald-300">✓ Conquistada</p>
      ) : (
        <div className="mt-3">
          <div className="h-1 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full rounded-full bg-amber-500/60" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-[11px] text-zinc-500">
            falta{falta > 1 ? 'm' : ''} {falta}
          </p>
        </div>
      )}

      <label className="mt-3 block">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">🎁 Recompensa pessoal</span>
        <input
          className="mt-1 w-full rounded-lg border border-white/5 bg-black/30 px-2.5 py-1.5 text-xs text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-amber-400/50"
          placeholder="Defina seu prêmio…"
          value={recompensa || ''}
          onChange={(e) => onRecompensa(e.target.value)}
        />
      </label>
    </div>
  );
}

export default function Badges({ ativos, rewards, setRewards }) {
  const conquistadas = PLACAS.filter((p) => ativos >= p.n).length;
  return (
    <section className="space-y-4">
      <div className="card flex items-center justify-between">
        <div>
          <p className="card-title">Placas conquistadas</p>
          <p className="mt-1 text-3xl font-bold">
            {conquistadas}
            <span className="text-lg text-zinc-500">/{PLACAS.length}</span>
          </p>
        </div>
        <p className="max-w-[55%] text-right text-xs leading-relaxed text-zinc-400">
          Desbloqueiam sozinhas pelo nº de clientes ativos. Na de Bronze, mande fazer a placa física. 🏆
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {PLACAS.map((p) => (
          <Placa
            key={p.n}
            p={p}
            ativos={ativos}
            recompensa={rewards[p.n]}
            onRecompensa={(v) => setRewards((r) => ({ ...r, [p.n]: v }))}
          />
        ))}
      </div>
    </section>
  );
}
