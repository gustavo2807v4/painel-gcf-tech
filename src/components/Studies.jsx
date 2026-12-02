import { useEffect, useMemo, useState } from 'react';
import { LIVROS, MODULOS, OBJECOES, TODAS_LICOES } from '../estudos/conteudo';
import { fmtData } from '../utils';
import { useStored } from '../hooks';
import Icon from './Icon';

export const proximaLicao = (feitas) => TODAS_LICOES.find((l) => !feitas[l.id]) || null;

function Bloco({ b }) {
  if (b.h) return <h3 className="pt-2 text-base font-bold text-zinc-100">{b.h}</h3>;
  if (b.p) return <p className="leading-relaxed text-zinc-300">{b.p}</p>;
  if (b.l)
    return (
      <ul className="space-y-1.5">
        {b.l.map((x, i) => (
          <li key={i} className="flex gap-2 leading-relaxed text-zinc-300">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    );
  if (b.s)
    return (
      <div className="rounded-xl border-l-2 border-amber-400 bg-amber-400/[0.06] px-3.5 py-2.5">
        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">💬 Fala pronta</p>
        <p className="italic leading-relaxed text-zinc-200">{b.s}</p>
      </div>
    );
  if (b.d)
    return (
      <div className="rounded-xl bg-sky-500/[0.08] px-3.5 py-2.5">
        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">💡 Dica</p>
        <p className="leading-relaxed text-zinc-300">{b.d}</p>
      </div>
    );
  if (b.x)
    return (
      <div className="rounded-xl bg-rose-500/[0.08] px-3.5 py-2.5">
        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">⚠️ Erro comum</p>
        <p className="leading-relaxed text-zinc-300">{b.x}</p>
      </div>
    );
  return null;
}

function Leitor({ licaoId, feitas, onConcluir, onDesmarcar, onAbrir, onVoltar }) {
  const idx = TODAS_LICOES.findIndex((l) => l.id === licaoId);
  const l = TODAS_LICOES[idx];
  const mod = MODULOS.find((m) => m.id === l?.modulo);
  const ant = TODAS_LICOES[idx - 1];
  const prox = TODAS_LICOES[idx + 1];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [licaoId]);
  if (!l) return null;
  const feita = feitas[l.id];

  return (
    <article className="space-y-4">
      <button className="flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200" onClick={onVoltar}>
        <Icon name="left" className="h-4 w-4" /> Voltar às trilhas
      </button>

      <header className="card border-amber-400/15">
        <p className="text-xs text-zinc-500">
          {mod.emoji} {mod.titulo} · {l.min} min
        </p>
        <h2 className="mt-1 text-xl font-bold leading-tight">{l.titulo}</h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-200/90">{l.resumo}</p>
      </header>

      <div className="card space-y-3 text-[15px]">
        {l.blocos.map((b, i) => (
          <Bloco key={i} b={b} />
        ))}
      </div>

      <div className="card border-emerald-400/20 bg-emerald-400/[0.04]">
        <p className="card-title text-emerald-300">🎯 Na prática</p>
        <p className="mt-1.5 leading-relaxed text-zinc-200">{l.pratica}</p>
      </div>

      {feita ? (
        <div className="flex items-center justify-between rounded-2xl bg-emerald-400/10 px-4 py-3">
          <span className="text-sm font-semibold text-emerald-300">✓ Concluída em {fmtData(feita)}</span>
          <button className="text-xs text-zinc-400 underline-offset-2 hover:underline" onClick={() => onDesmarcar(l.id)}>
            desmarcar
          </button>
        </div>
      ) : (
        <button className="btn-gold w-full py-3 text-base" onClick={() => onConcluir(l.id)}>
          <Icon name="check" className="h-5 w-5" strokeWidth={2.5} /> Concluir lição
        </button>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button className="btn-ghost justify-start text-left disabled:opacity-30" disabled={!ant} onClick={() => onAbrir(ant.id)}>
          <Icon name="left" className="h-4 w-4 shrink-0" />
          <span className="truncate text-xs">{ant ? ant.titulo : 'Início'}</span>
        </button>
        <button className="btn-ghost justify-end text-right disabled:opacity-30" disabled={!prox} onClick={() => onAbrir(prox.id)}>
          <span className="truncate text-xs">{prox ? prox.titulo : 'Fim'}</span>
          <Icon name="right" className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </article>
  );
}

function Trilhas({ feitas, onAbrir }) {
  const [aberto, setAberto] = useStored('gcf.moduloAberto', MODULOS[0].id);
  return (
    <div className="space-y-3">
      {MODULOS.map((m) => {
        const n = m.licoes.filter((l) => feitas[l.id]).length;
        const tot = m.licoes.length;
        const open = aberto === m.id;
        const done = n === tot;
        return (
          <div key={m.id} className={`card p-0 ${done ? 'border-emerald-400/20' : ''}`}>
            <button className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setAberto(open ? null : m.id)}>
              <span className="text-2xl">{m.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-tight">{m.titulo}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{m.descricao}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800">
                    <div className={`h-full rounded-full ${done ? 'bg-emerald-400' : 'bg-amber-400'}`} style={{ width: `${(n / tot) * 100}%` }} />
                  </div>
                  <span className="text-[11px] tabular-nums text-zinc-500">
                    {n}/{tot}
                  </span>
                </div>
              </div>
              <Icon name="right" className={`h-4 w-4 text-zinc-500 transition ${open ? 'rotate-90' : ''}`} />
            </button>
            {open && (
              <ul className="animate-fadein border-t border-white/5">
                {m.licoes.map((l) => (
                  <li key={l.id}>
                    <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03]" onClick={() => onAbrir(l.id)}>
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
                          feitas[l.id] ? 'border-emerald-400 bg-emerald-400 text-zinc-950' : 'border-zinc-600'
                        }`}
                      >
                        {feitas[l.id] && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm leading-snug ${feitas[l.id] ? 'text-zinc-400' : 'text-zinc-100'}`}>{l.titulo}</p>
                        <p className="text-[11px] text-zinc-500">{l.min} min</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TreinoObjecoes({ dominio, setDominio }) {
  // Ordem: as que ainda não sei primeiro.
  const ordem = useMemo(
    () => OBJECOES.map((_, i) => i).sort((a, b) => (dominio[a] === 'sei') - (dominio[b] === 'sei')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [pos, setPos] = useState(0);
  const [virada, setVirada] = useState(false);
  const i = ordem[pos % ordem.length];
  const o = OBJECOES[i];
  const sei = Object.values(dominio).filter((v) => v === 'sei').length;

  const marcar = (v) => {
    setDominio((d) => ({ ...d, [i]: v }));
    setVirada(false);
    setPos((p) => p + 1);
  };

  return (
    <div className="space-y-3">
      <div className="card flex items-center justify-between">
        <div>
          <p className="card-title">Objeções dominadas</p>
          <p className="mt-1 text-2xl font-bold">
            {sei}
            <span className="text-base text-zinc-500">/{OBJECOES.length}</span>
          </p>
        </div>
        <p className="max-w-[55%] text-right text-xs leading-relaxed text-zinc-400">
          Leia a objeção, responda <b>em voz alta</b> e só depois vire o card.
        </p>
      </div>

      <div className="card min-h-[16rem] border-amber-400/15">
        <div className="flex items-center justify-between text-[11px] text-zinc-500">
          <span>
            Card {(pos % ordem.length) + 1} de {ordem.length}
          </span>
          {dominio[i] === 'sei' && <span className="text-emerald-300">✓ dominada</span>}
          {dominio[i] === 'revisar' && <span className="text-orange-300">↻ revisar</span>}
        </div>
        <p className="mt-4 text-center text-2xl font-bold leading-snug">“{o.objecao}”</p>

        {!virada ? (
          <button className="btn-gold mx-auto mt-8 flex" onClick={() => setVirada(true)}>
            Ver resposta
          </button>
        ) : (
          <div className="mt-5 animate-fadein space-y-3 text-sm">
            <div className="rounded-xl bg-zinc-950/60 px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">O que está por trás</p>
              <p className="mt-0.5 leading-relaxed text-zinc-300">{o.porTras}</p>
            </div>
            <div className="rounded-xl border-l-2 border-amber-400 bg-amber-400/[0.06] px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">💬 Resposta</p>
              <p className="mt-0.5 italic leading-relaxed text-zinc-200">{o.resposta}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button className="btn bg-orange-500/15 text-orange-300 hover:bg-orange-500/25" onClick={() => marcar('revisar')}>
                ↻ Ainda não sei
              </button>
              <button className="btn bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" onClick={() => marcar('sei')}>
                ✓ Já sei
              </button>
            </div>
          </div>
        )}
      </div>
      <p className="text-center text-xs text-zinc-500">Base: lição "Método de 4 passos para qualquer objeção".</p>
    </div>
  );
}

function Livros() {
  return (
    <div className="space-y-3">
      <p className="px-1 text-sm text-zinc-400">Os livros que serviram de base para as trilhas. Um por mês já muda o jogo.</p>
      {LIVROS.map((b) => (
        <div key={b.titulo} className="card flex gap-3">
          <span className="text-2xl">📖</span>
          <div>
            <p className="font-semibold leading-tight">{b.titulo}</p>
            <p className="text-xs text-zinc-500">{b.autor}</p>
            <p className="mt-1.5 text-sm text-zinc-300">{b.porque}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

const ABAS = [
  ['trilhas', 'Trilhas'],
  ['objecoes', 'Objeções'],
  ['livros', 'Livros'],
];

export default function Studies({ estudos, setEstudos, licaoAberta, setLicaoAberta, onConcluir }) {
  const [aba, setAba] = useStored('gcf.estudosAba', 'trilhas');
  const feitas = estudos.feitas || {};
  const total = TODAS_LICOES.length;
  const n = TODAS_LICOES.filter((l) => feitas[l.id]).length;
  const prox = proximaLicao(feitas);
  const minutos = TODAS_LICOES.filter((l) => !feitas[l.id]).reduce((s, l) => s + l.min, 0);

  if (licaoAberta)
    return (
      <Leitor
        licaoId={licaoAberta}
        feitas={feitas}
        onConcluir={onConcluir}
        onDesmarcar={(id) =>
          setEstudos((e) => {
            const f = { ...e.feitas };
            delete f[id];
            return { ...e, feitas: f };
          })
        }
        onAbrir={setLicaoAberta}
        onVoltar={() => setLicaoAberta(null)}
      />
    );

  return (
    <section className="space-y-4">
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-zinc-900 to-amber-950/30 p-5">
        <p className="card-title">Área de estudos · vendas</p>
        <div className="mt-1 flex items-end justify-between">
          <p className="text-3xl font-extrabold">
            {n}
            <span className="text-lg font-medium text-zinc-500">/{total} lições</span>
          </p>
          <p className="pb-1 text-lg font-bold text-amber-300">{Math.round((n / total) * 100)}%</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all" style={{ width: `${(n / total) * 100}%` }} />
        </div>
        {prox ? (
          <button className="btn-gold mt-4 w-full" onClick={() => setLicaoAberta(prox.id)}>
            {n ? 'Continuar' : 'Começar'}: {prox.titulo}
          </button>
        ) : (
          <p className="mt-4 text-sm font-semibold text-emerald-300">🎓 Todas as trilhas concluídas! Agora é prática.</p>
        )}
        {prox && <p className="mt-2 text-center text-[11px] text-zinc-500">~{minutos} min de conteúdo restante</p>}
      </div>

      <div className="flex rounded-xl bg-zinc-900 p-1 ring-1 ring-white/5">
        {ABAS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setAba(id)}
            className={`flex-1 rounded-lg py-1.5 text-sm font-semibold transition ${aba === id ? 'bg-amber-400 text-zinc-950' : 'text-zinc-400'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {aba === 'trilhas' && <Trilhas feitas={feitas} onAbrir={setLicaoAberta} />}
      {aba === 'objecoes' && (
        <TreinoObjecoes
          dominio={estudos.objecoes || {}}
          setDominio={(fn) => setEstudos((e) => ({ ...e, objecoes: fn(e.objecoes || {}) }))}
        />
      )}
      {aba === 'livros' && <Livros />}
    </section>
  );
}
