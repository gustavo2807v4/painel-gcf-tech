import { useState } from 'react';
import { PACOTES, STATUS, STATUS_COR } from '../data';
import { SEGMENTOS } from '../crm';
import Icon from './Icon';
import Modal from './Modal';

const vazio = (today) => ({
  nome: '', contato: '', whatsapp: '', segmento: '', bairro: '',
  pacote: 'Atendente IA', setup: 1200, mensalidade: 400, status: 'Lead', data: today, dor: '', notas: '',
});

function Campo({ id, label, children, dica }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {dica && <p className="mt-1 text-[11px] text-zinc-500">{dica}</p>}
    </div>
  );
}

export default function ClientForm({ initial, today, onSave, onDelete, onClose }) {
  const [f, setF] = useState(() => ({ ...vazio(today), ...(initial || {}) }));
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const trocaPacote = (id) => {
    const p = PACOTES.find((x) => x.id === id);
    setF((x) => ({ ...x, pacote: id, setup: p.setup, mensalidade: p.mensalidade }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!f.nome.trim()) return;
    onSave({
      ...f,
      nome: f.nome.trim(),
      contato: f.contato.trim(),
      whatsapp: f.whatsapp.trim(),
      bairro: f.bairro.trim(),
      setup: Number(f.setup) || 0,
      mensalidade: Number(f.mensalidade) || 0,
      dor: f.dor === '' ? '' : Number(f.dor) || 0,
      ...(f.primeiroVencimento ? { diaVencimento: Math.min(28, Math.max(1, Number(f.diaVencimento) || 1)) } : {}),
    });
  };

  return (
    <Modal title={initial ? 'Editar cliente' : 'Novo cliente'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Campo id="nome" label="Nome do negócio *">
          <input id="nome" className="input" autoFocus={!initial} value={f.nome} onChange={(e) => set('nome', e.target.value)} placeholder="Ex.: Oficina do Zé" required />
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo id="contato" label="Nome do dono / contato">
            <input id="contato" className="input" value={f.contato} onChange={(e) => set('contato', e.target.value)} placeholder="Ex.: José" />
          </Campo>
          <Campo id="whats" label="WhatsApp">
            <input id="whats" type="tel" inputMode="tel" className="input" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="(11) 98888-7777" />
          </Campo>
        </div>
        <div>
          <span className="label">Segmento</span>
          <div className="flex flex-wrap gap-1.5">
            {SEGMENTOS.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => set('segmento', f.segmento === s ? '' : s)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  f.segmento === s ? 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/50' : 'bg-white/5 text-zinc-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Campo id="bairro" label="Bairro">
            <input id="bairro" className="input" value={f.bairro} onChange={(e) => set('bairro', e.target.value)} />
          </Campo>
          <Campo id="dor" label="Dor (R$/mês)">
            <input id="dor" type="number" min="0" step="any" inputMode="decimal" className="input" value={f.dor} onChange={(e) => set('dor', e.target.value)} placeholder="o que ELE disse" />
          </Campo>
        </div>
        <div>
          <span className="label">Pacote</span>
          <div className="grid grid-cols-3 gap-2">
            {PACOTES.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => trocaPacote(p.id)}
                className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                  f.pacote === p.id ? 'border-amber-400/70 bg-amber-400/10 text-amber-200' : 'border-white/10 text-zinc-400 hover:border-white/20'
                }`}
              >
                {p.id}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Campo id="setup" label="Setup (1x) R$">
            <input id="setup" type="number" min="0" step="any" inputMode="decimal" className="input" value={f.setup} onChange={(e) => set('setup', e.target.value)} />
          </Campo>
          <Campo id="mens" label="Mensalidade R$">
            <input id="mens" type="number" min="0" step="any" inputMode="decimal" className="input" value={f.mensalidade} onChange={(e) => set('mensalidade', e.target.value)} />
          </Campo>
        </div>
        <div>
          <span className="label">Status</span>
          <div className="flex flex-wrap gap-2">
            {STATUS.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => set('status', s)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  f.status === s ? STATUS_COR[s] + ' ring-1 ring-current' : 'bg-white/5 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <Campo id="data" label="Data (cadastro / fechamento)">
          <input id="data" type="date" className="input" value={f.data} onChange={(e) => set('data', e.target.value)} />
        </Campo>
        {f.status === 'Fechado' && f.primeiroVencimento && (
          <div className="grid grid-cols-2 gap-3">
            <Campo id="venc-dia" label="Dia do vencimento" dica="1 a 28">
              <input id="venc-dia" type="number" min="1" max="28" inputMode="numeric" className="input" value={f.diaVencimento ?? ''} onChange={(e) => set('diaVencimento', e.target.value)} />
            </Campo>
            <Campo id="venc-1" label="1º vencimento">
              <input id="venc-1" type="date" className="input" value={f.primeiroVencimento} onChange={(e) => set('primeiroVencimento', e.target.value)} />
            </Campo>
          </div>
        )}
        <Campo id="notas" label="Anotações">
          <textarea id="notas" rows={3} className="input resize-none" value={f.notas} onChange={(e) => set('notas', e.target.value)} placeholder="Estado atual, o que ele quer, quem decide…" />
        </Campo>
        <div className="flex gap-2 pt-2">
          {onDelete && (
            <button
              type="button"
              className="btn bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
              onClick={() => confirm(`Excluir "${f.nome}"?`) && onDelete()}
              aria-label="Excluir cliente"
            >
              <Icon name="trash" className="h-4 w-4" />
            </button>
          )}
          <button type="button" className="btn-ghost flex-1" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-gold flex-1">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
