import { useState } from 'react';
import { STATUS, STATUS_COR } from '../data';
import { prazo } from '../crm';
import { brl, fmtData } from '../utils';
import Icon from './Icon';
import ClientForm from './ClientForm';
import Messages from './Messages';
import Calculator from './Calculator';

function ProxBadge({ c, today }) {
  const pz = prazo(c.proximoContato, today);
  if (!pz || c.status === 'Cancelado') return null;
  return <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${pz.cor}`}>📞 {pz.txt}</span>;
}

function ClientCard({ c, today, onAbrir, onMove }) {
  const i = STATUS.indexOf(c.status);
  return (
    <div className="rounded-xl border border-white/5 bg-zinc-950/60 p-3">
      <button className="block w-full text-left" onClick={onAbrir}>
        <p className="truncate text-sm font-semibold">{c.nome}</p>
        <p className="mt-0.5 truncate text-xs text-zinc-500">
          {c.pacote}
          {c.segmento && ` · ${c.segmento}`}
        </p>
        <p className="mt-1.5 text-sm">
          <span className="font-bold text-amber-300">{brl(c.mensalidade)}</span>
          <span className="text-xs text-zinc-500">/mês</span>
        </p>
        <div className="mt-1.5">
          <ProxBadge c={c} today={today} />
        </div>
      </button>
      <div className="mt-2 flex items-center justify-between border-t border-white/5 pt-2">
        <button className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-zinc-400 hover:bg-white/10 disabled:opacity-20" disabled={i === 0} onClick={() => onMove(-1)} aria-label="Voltar etapa">
          <Icon name="left" className="h-4 w-4" />
        </button>
        <span className="text-[11px] text-zinc-500">{fmtData(c.data)}</span>
        <button className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-zinc-400 hover:bg-white/10 disabled:opacity-20" disabled={i === STATUS.length - 1} onClick={() => onMove(1)} aria-label="Avançar etapa">
          <Icon name="right" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

const VIEWS = [
  ['pipeline', 'Pipeline'],
  ['lista', 'Lista'],
  ['mensagens', 'Mensagens'],
];

export default function Clients({ clients, today, crm, onAbrir, view, setView, perfil, setPerfil, msgCliente, setMsgCliente }) {
  const [novo, setNovo] = useState(false);
  const [calc, setCalc] = useState(false);
  const [filtro, setFiltro] = useState('Todos');
  const [busca, setBusca] = useState('');

  const ordenados = [...clients].sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  const termo = busca.trim().toLowerCase();
  const lista = ordenados.filter(
    (c) =>
      (filtro === 'Todos' || c.status === filtro) &&
      (!termo || [c.nome, c.contato, c.segmento, c.bairro].some((x) => (x || '').toLowerCase().includes(termo)))
  );

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex rounded-xl bg-zinc-900 p-1 ring-1 ring-white/5">
          {VIEWS.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${view === id ? 'bg-amber-400 text-zinc-950' : 'text-zinc-400'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 gap-2">
          <button className="btn-ghost px-3" onClick={() => setCalc(true)} aria-label="Calculadora de retorno" title="Calculadora de retorno">
            <Icon name="calc" className="h-4 w-4" />
          </button>
          {view !== 'mensagens' && (
            <button className="btn-gold" onClick={() => setNovo(true)} aria-label="Novo cliente">
              <Icon name="plus" className="h-4 w-4" strokeWidth={2.5} />
              <span className="hidden sm:inline">Cliente</span>
            </button>
          )}
        </div>
      </div>

      {view === 'pipeline' && (
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
          {STATUS.map((s) => {
            const col = ordenados.filter((c) => c.status === s);
            const soma = col.reduce((t, c) => t + (Number(c.mensalidade) || 0), 0);
            return (
              <div key={s} className="w-[78%] shrink-0 snap-start sm:w-64">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COR[s]}`}>
                    {s} · {col.length}
                  </span>
                  {soma > 0 && <span className="text-[11px] text-zinc-500">{brl(soma)}/mês</span>}
                </div>
                <div className="min-h-[8rem] space-y-2 rounded-2xl border border-dashed border-white/[0.07] bg-zinc-900/40 p-2">
                  {col.map((c) => (
                    <ClientCard key={c.id} c={c} today={today} onAbrir={() => onAbrir(c.id)} onMove={(d) => crm.mover(c.id, d)} />
                  ))}
                  {!col.length && <p className="py-8 text-center text-xs text-zinc-600">vazio</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'lista' && (
        <>
          <input className="input" placeholder="Buscar por nome, contato, segmento, bairro…" value={busca} onChange={(e) => setBusca(e.target.value)} />
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {['Todos', ...STATUS].map((s) => (
              <button
                key={s}
                onClick={() => setFiltro(s)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${filtro === s ? 'bg-amber-400 text-zinc-950' : 'bg-white/5 text-zinc-400'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <ul className="card divide-y divide-white/5 p-0">
            {lista.map((c) => (
              <li key={c.id}>
                <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.02]" onClick={() => onAbrir(c.id)}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{c.nome}</p>
                    <p className="truncate text-xs text-zinc-500">
                      {[c.contato, c.segmento, c.pacote].filter(Boolean).join(' · ')}
                    </p>
                    <div className="mt-1">
                      <ProxBadge c={c} today={today} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-amber-300">{brl(c.mensalidade)}</p>
                    <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_COR[c.status]}`}>{c.status}</span>
                  </div>
                </button>
              </li>
            ))}
            {!lista.length && <li className="px-4 py-10 text-center text-sm text-zinc-500">Nenhum cliente encontrado.</li>}
          </ul>
        </>
      )}

      {view === 'mensagens' && (
        <Messages clients={clients} perfil={perfil} setPerfil={setPerfil} clienteId={msgCliente} setClienteId={setMsgCliente} />
      )}

      {view !== 'mensagens' && (
        <p className="text-center text-xs text-zinc-600">Toque no cliente para abrir a ficha. Use ‹ › nos cards para mudar de etapa.</p>
      )}

      {calc && <Calculator cliente={null} perfil={perfil} onClose={() => setCalc(false)} />}

      {novo && (
        <ClientForm
          initial={null}
          today={today}
          onSave={(data) => {
            crm.salvar(data);
            setNovo(false);
          }}
          onClose={() => setNovo(false)}
        />
      )}
    </section>
  );
}
