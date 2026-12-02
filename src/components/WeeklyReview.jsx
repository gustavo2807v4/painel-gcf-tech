import { useState } from 'react';
import { METAS_SEMANA, PERGUNTAS, dadosDaSemana, focoAtual, semanaParaRevisar } from '../revisao';
import { rotuloProximo } from '../crm';
import { addDays, brl, fmtData, startOfWeek } from '../utils';
import Modal from './Modal';

const intervalo = (semana, fim) => `${fmtData(semana)} a ${fmtData(fim)}`;

function Numero({ label, valor, meta }) {
  const ok = meta !== undefined && valor >= meta;
  return (
    <div className={`rounded-xl p-3 ${ok ? 'bg-emerald-500/10' : 'bg-zinc-950/60'}`}>
      <p className={`text-2xl font-bold tabular-nums ${ok ? 'text-emerald-300' : ''}`}>
        {valor}
        {meta !== undefined && <span className="text-sm font-normal text-zinc-500">/{meta}</span>}
      </p>
      <p className="text-[11px] text-zinc-500">{label}</p>
    </div>
  );
}

function Lista({ titulo, itens, vazio, render }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">
        {titulo} <span className="text-zinc-500">({itens.length})</span>
      </p>
      {itens.length ? <ul className="space-y-1.5">{itens.map(render)}</ul> : <p className="text-xs text-zinc-500">{vazio}</p>}
    </div>
  );
}

export function WeeklyReview({ semana, today, clients, history, estudos, existente, onSalvar, onClose, onAbrir }) {
  const d = dadosDaSemana({ semana, today, clients, history, estudos });
  const [passo, setPasso] = useState(0);
  const [resp, setResp] = useState(() => ({ energia: 3, ...(existente || {}) }));
  const set = (k, v) => setResp((r) => ({ ...r, [k]: v }));
  const dMrr = d.mrrFim - d.mrrInicio;

  const salvar = () => {
    onSalvar({
      ...resp,
      feitaEm: today,
      numeros: {
        prospects: d.t.prospects, followups: d.t.followups, demos: d.t.demos, propostas: d.t.propostas,
        completos: d.t.completos, fechados: d.fechados.length, licoes: d.licoes, mrrInicio: d.mrrInicio, mrrFim: d.mrrFim,
      },
    });
    setPasso(3);
  };

  const PASSOS = ['Números', 'Pipeline', 'Reflexão'];

  return (
    <Modal title={`Revisão da semana · ${intervalo(semana, d.fim)}`} onClose={onClose}>
      {passo < 3 && (
        <div className="mb-4 flex gap-1.5">
          {PASSOS.map((p, i) => (
            <button key={p} onClick={() => setPasso(i)} className="flex-1">
              <div className={`h-1 rounded-full ${i <= passo ? 'bg-amber-400' : 'bg-zinc-800'}`} />
              <p className={`mt-1 text-[11px] ${i === passo ? 'font-semibold text-amber-300' : 'text-zinc-500'}`}>{p}</p>
            </button>
          ))}
        </div>
      )}

      {passo === 0 && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <Numero label="abordagens" valor={d.t.prospects} meta={METAS_SEMANA.prospects} />
            <Numero label="demos" valor={d.t.demos} meta={METAS_SEMANA.demos} />
            <Numero label="propostas" valor={d.t.propostas} meta={METAS_SEMANA.propostas} />
            <Numero label="follow-ups" valor={d.t.followups} />
            <Numero label="dias 100%" valor={d.t.completos} />
            <Numero label="lições" valor={d.licoes} />
          </div>
          <div className="rounded-xl bg-amber-400/[0.07] p-3">
            <p className="text-sm text-zinc-300">
              <b className="text-amber-300">{d.fechados.length}</b> cliente{d.fechados.length === 1 ? '' : 's'} fechado{d.fechados.length === 1 ? '' : 's'}
              {d.fechados.length > 0 && `: ${d.fechados.map((c) => c.nome).join(', ')}`}
            </p>
            <p className="mt-1 text-sm text-zinc-300">
              MRR: {brl(d.mrrInicio)} → <b className="text-zinc-100">{brl(d.mrrFim)}</b>{' '}
              {dMrr !== 0 && <span className={dMrr > 0 ? 'text-emerald-300' : 'text-rose-300'}>({dMrr > 0 ? '+' : ''}{brl(dMrr)})</span>}
            </p>
          </div>
          <p className="text-xs leading-relaxed text-zinc-500">
            Lembre: atividade você controla, resultado atrasa. Se as abordagens bateram a meta, a semana foi boa — mesmo sem venda.
          </p>
          <button className="btn-gold w-full" onClick={() => setPasso(1)}>Próximo: pipeline</button>
        </div>
      )}

      {passo === 1 && (
        <div className="space-y-4">
          <Lista
            titulo="✅ Quem avançou"
            itens={d.avancaram}
            vazio="Ninguém passou de etapa esta semana."
            render={(c) => (
              <li key={c.id}>
                <button className="w-full rounded-lg bg-emerald-500/[0.07] px-3 py-2 text-left text-sm" onClick={() => onAbrir(c.id)}>
                  {c.nome} <span className="text-xs text-zinc-500">· {c.status}</span>
                </button>
              </li>
            )}
          />
          <Lista
            titulo="🧊 Quem esfriou"
            itens={d.esfriaram}
            vazio="Nenhum lead parado. 👏"
            render={(c) => (
              <li key={c.id}>
                <button className="w-full rounded-lg bg-sky-500/[0.07] px-3 py-2 text-left text-sm" onClick={() => onAbrir(c.id)}>
                  {c.nome}{' '}
                  <span className="text-xs text-zinc-500">
                    · {c.proximoContato ? `${rotuloProximo(c)} desde ${fmtData(c.proximoContato)}` : 'sem próximo contato'}
                  </span>
                </button>
              </li>
            )}
          />
          <Lista
            titulo="💰 Quem cobrar"
            itens={d.cobrar}
            vazio="Nenhuma mensalidade atrasada."
            render={({ c, k, dias }) => (
              <li key={c.id + k.mes}>
                <button className="w-full rounded-lg bg-rose-500/[0.07] px-3 py-2 text-left text-sm" onClick={() => onAbrir(c.id)}>
                  {c.nome} <span className="text-xs text-zinc-500">· {brl(k.valor)} · {dias}d de atraso</span>
                </button>
              </li>
            )}
          />
          <p className="text-xs text-zinc-500">Toque num nome para abrir a ficha e já agendar o próximo contato.</p>
          <div className="flex gap-2">
            <button className="btn-ghost flex-1" onClick={() => setPasso(0)}>Voltar</button>
            <button className="btn-gold flex-1" onClick={() => setPasso(2)}>Próximo: reflexão</button>
          </div>
        </div>
      )}

      {passo === 2 && (
        <div className="space-y-3">
          {PERGUNTAS.map((p) => (
            <div key={p.id}>
              <label className="label text-sm text-zinc-200" htmlFor={`rv-${p.id}`}>{p.label}</label>
              <textarea id={`rv-${p.id}`} rows={2} className="input resize-none" placeholder={p.dica} value={resp[p.id] || ''} onChange={(e) => set(p.id, e.target.value)} />
            </div>
          ))}
          <div>
            <p className="label text-sm text-zinc-200">🔋 Energia da semana</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => set('energia', n)}
                  className={`flex-1 rounded-xl py-2 text-lg transition ${resp.energia === n ? 'bg-amber-400/20 ring-1 ring-amber-400/60' : 'bg-white/5 grayscale'}`}
                  aria-label={`Energia ${n}`}
                >
                  {['😫', '😕', '😐', '🙂', '🔥'][n - 1]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button className="btn-ghost flex-1" onClick={() => setPasso(1)}>Voltar</button>
            <button className="btn-gold flex-1" onClick={salvar}>Concluir revisão</button>
          </div>
        </div>
      )}

      {passo === 3 && (
        <div className="space-y-4 text-center">
          <div className="animate-pop text-6xl">🎉</div>
          <p className="text-lg font-bold">Revisão feita. Agora recarregue.</p>
          {resp.vitoria && (
            <p className="rounded-xl bg-white/5 p-3 text-sm text-zinc-300">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Vitória da semana</span>
              <br />
              {resp.vitoria}
            </p>
          )}
          {resp.foco && (
            <p className="rounded-xl bg-amber-400/10 p-3 text-sm text-amber-100">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">Foco da próxima semana</span>
              <br />
              {resp.foco}
            </p>
          )}
          <button className="btn-gold w-full" onClick={onClose}>Fechar</button>
        </div>
      )}
    </Modal>
  );
}

// Card do Início: chama para a revisão (sexta a domingo, ou segunda se a passada ficou pendente) e mostra o foco.
export function RevisaoCard({ revisoes, today, onFazer }) {
  const pendente = semanaParaRevisar(revisoes, today);
  const foco = focoAtual(revisoes, today);
  if (!pendente && !foco) return null;
  return (
    <section className="space-y-3">
      {pendente && (
        <button onClick={() => onFazer(pendente)} className="card flex w-full items-center gap-3 border-amber-400/30 text-left transition hover:border-amber-400/60">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-2xl">📋</span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{pendente === startOfWeek(today) ? 'Hora da revisão de sexta' : 'Revisão da semana passada pendente'}</p>
            <p className="text-xs text-zinc-400">5 minutos: números, pipeline e o foco da próxima semana.</p>
          </div>
          <span className="text-zinc-500">›</span>
        </button>
      )}
      {foco && (
        <div className="card border-amber-400/15">
          <p className="card-title">🎯 Foco da semana</p>
          <p className="mt-1 font-semibold leading-snug text-zinc-100">{foco.foco}</p>
        </div>
      )}
    </section>
  );
}

// Histórico de revisões (Métricas → Revisões).
export function HistoricoRevisoes({ revisoes, today, onFazer }) {
  const semanas = Object.keys(revisoes).sort().reverse();
  const esta = startOfWeek(today);
  return (
    <section className="space-y-3">
      <button className="btn-gold w-full py-3" onClick={() => onFazer(esta)}>
        {revisoes[esta] ? 'Refazer a revisão desta semana' : 'Fazer a revisão desta semana'}
      </button>
      {!revisoes[addDays(esta, -7)] && (
        <button className="btn-ghost w-full" onClick={() => onFazer(addDays(esta, -7))}>
          Fazer a revisão da semana passada
        </button>
      )}
      {semanas.length === 0 && <p className="py-6 text-center text-sm text-zinc-500">Nenhuma revisão ainda. A primeira é nesta sexta. 📋</p>}
      {semanas.map((s) => {
        const r = revisoes[s];
        const n = r.numeros || {};
        return (
          <div key={s} className="card space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Semana de {fmtData(s)}</p>
              <span className="text-lg">{['😫', '😕', '😐', '🙂', '🔥'][(r.energia || 3) - 1]}</span>
            </div>
            <p className="text-xs text-zinc-400">
              {n.prospects ?? 0} abordagens · {n.demos ?? 0} demos · {n.propostas ?? 0} propostas · {n.fechados ?? 0} fechados · MRR {brl(n.mrrFim ?? 0)}
            </p>
            {PERGUNTAS.filter((p) => r[p.id]).map((p) => (
              <p key={p.id} className="text-sm leading-snug text-zinc-300">
                <span className="text-xs text-zinc-500">{p.label}: </span>
                {r[p.id]}
              </p>
            ))}
            <button className="text-xs font-semibold text-amber-300" onClick={() => onFazer(s)}>
              Editar
            </button>
          </div>
        );
      })}
    </section>
  );
}
