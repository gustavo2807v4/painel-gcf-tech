import { useEffect } from 'react';
import { COR_DEGRAU, PATENTES, XP_POR } from '../xp';

const fmt = (n) => Math.round(n).toLocaleString('pt-BR');

// Selo compacto do cabeçalho.
export function XpChip({ x, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 rounded-2xl bg-white/5 py-1.5 pl-2 pr-3 text-left ring-1 ring-white/5 transition hover:bg-white/10">
      <span className="text-xl leading-none">{x.patente.emoji}</span>
      <div className="leading-tight">
        <p className="text-xs font-bold">{x.patente.nome}</p>
        <div className="mt-0.5 flex items-center gap-1.5">
          <div className="h-1 w-14 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full rounded-full bg-amber-400" style={{ width: `${x.pct}%` }} />
          </div>
          {x.hoje > 0 && <span className="text-[10px] font-semibold text-emerald-300">+{fmt(x.hoje)}</span>}
        </div>
      </div>
    </button>
  );
}

// Card grande da aba Placas.
export function PatenteCard({ x }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-amber-400/25 bg-gradient-to-br from-zinc-900 to-amber-950/40 p-5">
      <div className="flex items-center gap-4">
        <span className="text-5xl drop-shadow-[0_0_12px_rgba(251,191,36,0.4)]">{x.patente.emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="card-title">Patente · nível {x.nivel}/{PATENTES.length}</p>
          <p className="text-2xl font-extrabold">{x.patente.nome}</p>
          <p className="text-sm text-zinc-400">
            <b className="text-amber-300">{fmt(x.xp)} XP</b> · {fmt(x.semana)} esta semana
          </p>
        </div>
      </div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-zinc-800">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-600 to-yellow-300 transition-[width] duration-700" style={{ width: `${x.pct}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-zinc-400">
        {x.prox ? (
          <>
            Faltam <b className="text-zinc-200">{fmt(x.prox.xp - x.xp)} XP</b> para {x.prox.emoji} {x.prox.nome}
          </>
        ) : (
          'Patente máxima. 👑'
        )}
      </p>
      <details className="mt-3 text-xs text-zinc-400">
        <summary className="cursor-pointer font-semibold text-zinc-300">Como ganhar XP</summary>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
          {[
            ['Abordagem', XP_POR.prospects],
            ['Follow-up', XP_POR.followups],
            ['Teste da dor', XP_POR.teste],
            ['Demo', XP_POR.demos],
            ['Proposta', XP_POR.propostas],
            ['Dia com metas 100%', XP_POR.diaCompleto],
            ['Cliente fechado', XP_POR.fechado],
            ['Lição concluída', XP_POR.licao],
            ['Revisão semanal', XP_POR.revisao],
            ['Objeção dominada', XP_POR.objecao],
          ].map(([l, v]) => (
            <li key={l} className="flex justify-between">
              <span>{l}</span>
              <span className="font-semibold text-amber-300">+{v}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-zinc-500">O XP premia o esforço, que você controla. A venda vem por consequência.</p>
      </details>
    </section>
  );
}

export function Medalhas({ lista }) {
  const total = lista.reduce((s, m) => s + m.degraus.length, 0);
  const feitas = lista.reduce((s, m) => s + m.nivel, 0);
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="card-title">Medalhas de esforço</p>
          <p className="text-xs text-zinc-500">Premiam a atividade enquanto as vendas não chegam.</p>
        </div>
        <p className="text-sm font-bold tabular-nums">
          {feitas}
          <span className="text-zinc-500">/{total}</span>
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {lista.map((m) => {
          const base = m.nivel ? m.degraus[m.nivel - 1] : 0;
          const pct = m.prox ? Math.min(100, ((m.v - base) / (m.prox - base)) * 100) : 100;
          return (
            <div key={m.id} className={`card p-3.5 ${m.completo ? 'border-amber-400/30' : ''}`}>
              <div className="flex items-center gap-2.5">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl ${COR_DEGRAU[Math.min(m.nivel, COR_DEGRAU.length - 1)]} ${m.nivel ? '' : 'opacity-40'}`}>
                  {m.emoji}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{m.grupo}</p>
                  <p className="text-[11px] text-zinc-500">
                    {fmt(m.v)} {m.sufixo || ''}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex gap-1">
                {m.degraus.map((d, i) => (
                  <div key={d} className="flex-1" title={`${d} ${m.sufixo || ''}`}>
                    <div className={`h-1.5 rounded-full ${i < m.nivel ? 'bg-amber-400' : 'bg-zinc-800'}`} />
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-500">
                {m.prox ? (
                  <>
                    próxima: <b className="text-zinc-300">{fmt(m.prox)}</b>
                    <span className="ml-1">({Math.floor(pct)}%)</span>
                  </>
                ) : (
                  <span className="font-semibold text-amber-300">★ completa</span>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// Aviso discreto de conquista (medalha nova ou promoção de patente).
export function Toast({ toast, onClose }) {
  useEffect(() => {
    const id = setTimeout(onClose, 4500);
    return () => clearTimeout(id);
  }, [toast, onClose]);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4">
      <button
        onClick={onClose}
        className="pointer-events-auto flex max-w-sm animate-fadein items-center gap-3 rounded-2xl border border-amber-400/40 bg-zinc-900/95 px-4 py-3 text-left shadow-2xl shadow-amber-500/20 backdrop-blur"
      >
        <span className="animate-pop text-3xl">{toast.emoji}</span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">{toast.titulo}</p>
          <p className="text-sm font-semibold">{toast.texto}</p>
        </div>
      </button>
    </div>
  );
}
