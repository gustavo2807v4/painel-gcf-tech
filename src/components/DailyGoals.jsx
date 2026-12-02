import { useState } from 'react';
import { EXTRAS, METAS } from '../data';
import { addDays, dia, diaCompleto, metaFeita, ofensiva, parseKey, recorde } from '../utils';
import Icon from './Icon';

function Counter({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      <button
        className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-zinc-300 transition hover:bg-white/10 active:scale-90 disabled:opacity-30"
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={value <= 0}
        aria-label="Diminuir"
      >
        <Icon name="minus" className="h-4 w-4" />
      </button>
      <span className="w-7 text-center font-bold tabular-nums">{value}</span>
      <button
        className="grid h-8 w-8 place-items-center rounded-lg bg-amber-400/15 text-amber-300 transition hover:bg-amber-400/25 active:scale-90"
        onClick={() => onChange(value + 1)}
        aria-label="Aumentar"
      >
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </div>
  );
}

function Check({ ok }) {
  return (
    <span
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition ${
        ok ? 'border-emerald-400 bg-emerald-400 text-zinc-950' : 'border-zinc-600'
      }`}
    >
      {ok && <Icon name="check" className="h-4 w-4" strokeWidth={3} />}
    </span>
  );
}

function InfoButton({ open, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold transition ${
        open ? 'bg-amber-400 text-zinc-950' : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'
      }`}
      aria-label="Como fazer esta meta"
      aria-expanded={open}
    >
      ?
    </button>
  );
}

function Ajuda({ ajuda, onAbrirLicao }) {
  return (
    <div className="animate-fadein space-y-2.5 border-t border-white/5 px-3 pb-3 pt-3 text-sm">
      <p className="leading-relaxed text-zinc-300">{ajuda.oque}</p>
      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">Como fazer</p>
        <ol className="space-y-1">
          {ajuda.como.map((c, i) => (
            <li key={i} className="flex gap-2 leading-snug text-zinc-300">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-amber-400/15 text-[10px] font-bold text-amber-300">
                {i + 1}
              </span>
              <span>{c}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="rounded-lg bg-zinc-950/60 px-2.5 py-2 text-xs leading-relaxed text-zinc-400">{ajuda.conta}</p>
      <p className="text-xs leading-relaxed text-zinc-400">
        <span className="font-semibold text-zinc-300">💡 Dica:</span> {ajuda.dica}
      </p>
      {ajuda.licao && (
        <button className="text-xs font-semibold text-amber-300 hover:text-amber-200" onClick={() => onAbrirLicao(ajuda.licao)}>
          📚 Ver a lição completa →
        </button>
      )}
    </div>
  );
}

export default function DailyGoals({ today, history, setHistory, onAbrirLicao }) {
  const [aberta, setAberta] = useState(null);
  const entry = dia(history, today);
  const set = (field, value) => setHistory((h) => ({ ...h, [today]: { ...dia(h, today), [field]: value } }));
  const toggle = (id) => setAberta((a) => (a === id ? null : id));

  const feitas = METAS.filter((m) => metaFeita(m, entry)).length;
  const completo = feitas === METAS.length;
  const streak = ofensiva(history, today);
  const best = Math.max(recorde(history, today), streak);
  const semana = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  return (
    <section className="card space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="card-title">Metas de hoje</p>
          <p className="mt-1 text-sm text-zinc-400">
            {completo ? (
              <span className="font-semibold text-emerald-300">Dia cumprido. Ofensiva garantida! ✅</span>
            ) : (
              <>
                {feitas}/{METAS.length} feitas · toque em <b className="text-zinc-300">?</b> para ver como fazer
              </>
            )}
          </p>
        </div>
        <div
          className={`flex items-center gap-1.5 rounded-2xl px-3 py-2 ${
            streak > 0 ? 'bg-orange-500/15 text-orange-300' : 'bg-zinc-800 text-zinc-500'
          }`}
          title={`Recorde: ${best} dia(s)`}
        >
          <Icon name="flame" className={`h-5 w-5 ${streak > 0 ? 'animate-float fill-orange-400/40' : ''}`} />
          <div className="leading-none">
            <p className="text-xl font-extrabold tabular-nums">{streak}</p>
            <p className="text-[10px] uppercase tracking-wider opacity-80">ofensiva</p>
          </div>
        </div>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${completo ? 'bg-emerald-400' : 'bg-amber-400'}`}
          style={{ width: `${(feitas / METAS.length) * 100}%` }}
        />
      </div>

      <ul className="space-y-2">
        {METAS.map((m) => {
          const ok = metaFeita(m, entry);
          const open = aberta === m.id;
          return (
            <li
              key={m.id}
              className={`overflow-hidden rounded-xl border transition ${
                open
                  ? 'border-amber-400/30 bg-zinc-950/60'
                  : ok
                    ? 'border-emerald-400/20 bg-emerald-400/[0.06]'
                    : 'border-white/5 bg-zinc-950/40'
              }`}
            >
              <div className="flex items-center gap-2.5 px-3 py-2.5">
                {m.alvo ? (
                  <>
                    <Check ok={ok} />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm ${ok ? 'text-zinc-300' : 'text-zinc-100'}`}>{m.label}</p>
                      <p className="text-xs text-zinc-500">
                        meta: {m.alvo}
                        {m.alvo > 1 && ` · ${Math.min(entry[m.id], m.alvo)}/${m.alvo}`}
                      </p>
                    </div>
                    <InfoButton open={open} onClick={() => toggle(m.id)} />
                    <Counter value={Number(entry[m.id]) || 0} onChange={(v) => set(m.id, v)} />
                  </>
                ) : (
                  <>
                    <button className="flex min-w-0 flex-1 items-center gap-2.5 text-left" onClick={() => set(m.id, !entry[m.id])}>
                      <Check ok={ok} />
                      <span className={`text-sm ${ok ? 'text-zinc-300' : 'text-zinc-100'}`}>{m.label}</span>
                    </button>
                    <InfoButton open={open} onClick={() => toggle(m.id)} />
                  </>
                )}
              </div>
              {open && <Ajuda ajuda={m.ajuda} onAbrirLicao={onAbrirLicao} />}
            </li>
          );
        })}
      </ul>

      <div className="grid gap-2 sm:grid-cols-2">
        {EXTRAS.map((x) => {
          const open = aberta === x.id;
          return (
            <div key={x.id} className="rounded-xl bg-zinc-950/40">
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <span className="flex-1 text-xs leading-tight text-zinc-400">{x.label}</span>
                <InfoButton open={open} onClick={() => toggle(x.id)} />
                <Counter value={Number(entry[x.id]) || 0} onChange={(v) => set(x.id, v)} />
              </div>
              {open && (
                <div className="animate-fadein border-t border-white/5 px-3 py-2.5 text-xs leading-relaxed text-zinc-400">
                  {x.ajuda}{' '}
                  <button className="font-semibold text-amber-300" onClick={() => onAbrirLicao(x.licao)}>
                    Ver lição →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div>
        <p className="mb-2 text-xs text-zinc-500">
          Últimos 7 dias · recorde {best} dia{best === 1 ? '' : 's'}
        </p>
        <div className="flex justify-between gap-1.5">
          {semana.map((k) => {
            const ok = diaCompleto(history[k]);
            const wd = parseKey(k).toLocaleDateString('pt-BR', { weekday: 'narrow' });
            const hoje = k === today;
            return (
              <div key={k} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`grid h-8 w-full max-w-[2.5rem] place-items-center rounded-lg text-xs ${
                    ok ? 'bg-orange-500/80 text-white' : 'bg-zinc-800/80 text-zinc-600'
                  } ${hoje ? 'ring-2 ring-amber-400/60' : ''}`}
                >
                  {ok ? '🔥' : '·'}
                </div>
                <span className={`text-[10px] uppercase ${hoje ? 'text-amber-300' : 'text-zinc-500'}`}>{wd}</span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-zinc-500">
        <span className="text-zinc-400">Dia ruim?</span> Reduza a meta a uma coisa — 5 abordagens, só isso. Constância
        vence intensidade.
      </p>
    </section>
  );
}
