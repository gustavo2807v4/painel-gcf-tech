import { useState } from 'react';
import { STATUS_COR } from '../data';
import { CADENCIA, TIPOS_CONTATO, msgDoProximo, passoAtual, prazo, preencher, rotuloProximo, sugerirProximo, registrarContato, tipoContato, waLink } from '../crm';
import { msgPorId } from '../estudos/mensagens';
import { addDays, brl, fmtData } from '../utils';
import Icon from './Icon';
import Modal from './Modal';
import ClientForm from './ClientForm';
import Calculator from './Calculator';
import { PagamentosCliente } from './Payments';

function Info({ label, valor }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">{label}</p>
      <p className={`truncate text-sm ${valor ? 'text-zinc-200' : 'text-zinc-600'}`}>{valor || '—'}</p>
    </div>
  );
}

function Registrar({ c, today, onSalvar, onCancelar }) {
  const p = passoAtual(c);
  const [tipo, setTipo] = useState(p?.tipo || 'followup');
  const [nota, setNota] = useState('');
  // Sugestão de próxima data simulando o registro com o tipo escolhido.
  const sugestao = (t) => registrarContato(c, { tipo: t }, today).proximoContato || '';
  const [proximo, setProximo] = useState(() => sugestao(p?.tipo || 'followup'));
  const meta = tipoContato(tipo).meta;

  return (
    <div className="animate-fadein space-y-3 rounded-2xl border border-amber-400/20 bg-zinc-950/50 p-3">
      <p className="text-sm font-semibold">Registrar contato de hoje</p>
      <div className="flex flex-wrap gap-1.5">
        {TIPOS_CONTATO.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTipo(t.id);
              setProximo(sugestao(t.id));
            }}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
              tipo === t.id ? 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/50' : 'bg-white/5 text-zinc-400'
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>
      <textarea rows={2} className="input resize-none" placeholder="O que aconteceu? (opcional)" value={nota} onChange={(e) => setNota(e.target.value)} />
      <div>
        <label className="label" htmlFor="prox">Próximo contato</label>
        <div className="flex gap-2">
          <input id="prox" type="date" className="input" value={proximo} onChange={(e) => setProximo(e.target.value)} />
          <button className="btn-ghost shrink-0 text-xs" onClick={() => setProximo('')}>Sem data</button>
        </div>
      </div>
      {meta && <p className="text-[11px] text-emerald-300/80">✓ Conta automaticamente na meta do dia.</p>}
      <div className="flex gap-2">
        <button className="btn-ghost flex-1" onClick={onCancelar}>Cancelar</button>
        <button className="btn-gold flex-1" onClick={() => onSalvar({ tipo, nota, proximo: proximo || null })}>Salvar</button>
      </div>
    </div>
  );
}

export default function ClientSheet({ c, today, perfil, crm, onMensagens, onClose }) {
  const [editando, setEditando] = useState(false);
  const [registrando, setRegistrando] = useState(false);
  const [calc, setCalc] = useState(false);

  if (calc)
    return (
      <Calculator
        cliente={c}
        perfil={perfil}
        onSalvarDor={(dor) => crm.atualizar(c.id, { dor })}
        onClose={() => setCalc(false)}
      />
    );

  if (editando)
    return (
      <ClientForm
        initial={c}
        today={today}
        onSave={(data) => {
          crm.salvar(data, c.id);
          setEditando(false);
        }}
        onDelete={() => {
          crm.excluir(c.id);
          onClose();
        }}
        onClose={() => setEditando(false)}
      />
    );

  const p = passoAtual(c);
  const pz = prazo(c.proximoContato, today);
  const msg = msgPorId(msgDoProximo(c));
  const textoMsg = msg ? preencher(msg.texto, c, perfil) : '';
  const historico = [...(c.historico || [])].reverse();

  return (
    <Modal title={c.nome} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-1 font-semibold ${STATUS_COR[c.status]}`}>{c.status}</span>
          <span className="text-zinc-400">
            {c.pacote} · <b className="text-amber-300">{brl(c.mensalidade)}</b>/mês · setup {brl(c.setup)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <a
            href={waLink(c.whatsapp, textoMsg)}
            target="_blank"
            rel="noreferrer"
            className="btn bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
            title={c.whatsapp ? 'Abrir conversa com a mensagem da etapa' : 'Sem número: o WhatsApp vai pedir o contato'}
          >
            WhatsApp
          </a>
          <button className="btn-ghost" onClick={onMensagens}>Mensagens</button>
          <button className="btn-ghost" onClick={() => setCalc(true)}>Calculadora</button>
          <button className="btn-ghost" onClick={() => setEditando(true)}>Editar</button>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl bg-zinc-950/50 p-3">
          <Info label="Contato" valor={c.contato} />
          <Info label="WhatsApp" valor={c.whatsapp} />
          <Info label="Segmento" valor={c.segmento} />
          <Info label="Bairro" valor={c.bairro} />
          <Info label="Dor por mês" valor={Number(c.dor) > 0 ? brl(c.dor) : ''} />
          <Info label="Cadastro / fechamento" valor={fmtData(c.data)} />
        </div>

        {/* Próximo contato + cadência */}
        <div className="rounded-2xl border border-white/5 bg-zinc-950/50 p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Próximo contato</p>
              {c.proximoContato ? (
                <p className="mt-0.5 text-sm font-semibold">
                  {fmtData(c.proximoContato)} · {rotuloProximo(c)}
                </p>
              ) : (
                <p className="mt-0.5 text-sm text-zinc-500">Nenhum agendado</p>
              )}
              {p && c.proximoContato && !c.proximaAcao && <p className="mt-1 text-xs leading-snug text-zinc-400">{p.acao}</p>}
            </div>
            {pz && <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${pz.cor}`}>{pz.txt}</span>}
          </div>

          {c.status !== 'Fechado' && c.status !== 'Cancelado' && (
            <div className="mt-3 flex gap-1">
              {CADENCIA.map((s, i) => (
                <div key={i} className="flex-1" title={`Dia ${s.offset + 1} · ${s.label}`}>
                  <div className={`h-1.5 rounded-full ${i < (c.passo || 0) ? 'bg-amber-400' : i === (c.passo || 0) ? 'bg-amber-400/40' : 'bg-zinc-800'}`} />
                  <p className="mt-1 text-center text-[9px] text-zinc-500">D{s.offset + 1}</p>
                </div>
              ))}
            </div>
          )}
          {c.status !== 'Fechado' && c.status !== 'Cancelado' && !p && (
            <p className="mt-2 text-xs text-zinc-500">Cadência concluída. Agende um contato manual ou mova para Cancelado.</p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {!registrando && (
              <button className="btn-gold flex-1" onClick={() => setRegistrando(true)}>
                <Icon name="plus" className="h-4 w-4" strokeWidth={2.5} /> Registrar contato
              </button>
            )}
            {c.proximoContato && !registrando && (
              <button className="btn-ghost" onClick={() => crm.reagendar(c.id, addDays(c.proximoContato > today ? c.proximoContato : today, 1))}>
                Adiar 1 dia
              </button>
            )}
            {!c.proximoContato && !registrando && (
              <button className="btn-ghost" onClick={() => crm.reagendar(c.id, sugerirProximo(c, today) || addDays(today, 2))}>
                Agendar
              </button>
            )}
          </div>
          {registrando && (
            <div className="mt-3">
              <Registrar
                c={c}
                today={today}
                onCancelar={() => setRegistrando(false)}
                onSalvar={(payload) => {
                  crm.registrar(c.id, payload);
                  setRegistrando(false);
                }}
              />
            </div>
          )}
        </div>

        <PagamentosCliente c={c} today={today} crm={crm} />

        <div>
          <label className="label" htmlFor="notas-ficha">Anotações</label>
          <textarea
            id="notas-ficha"
            rows={3}
            className="input resize-none"
            defaultValue={c.notas}
            placeholder="Estado atual, estado futuro, quem decide, objeções…"
            onBlur={(e) => e.target.value !== c.notas && crm.atualizar(c.id, { notas: e.target.value })}
          />
        </div>

        <div>
          <p className="label">Histórico de contatos ({historico.length})</p>
          {historico.length ? (
            <ol className="relative space-y-3 border-l border-white/10 pl-4">
              {historico.map((h) => {
                const t = tipoContato(h.tipo);
                return (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[1.4rem] top-0 grid h-5 w-5 place-items-center rounded-full bg-zinc-800 text-[10px]">{t.emoji}</span>
                    <p className="text-sm">
                      <span className="font-semibold">{t.label}</span>
                      <span className="text-xs text-zinc-500"> · {fmtData(h.data)}</span>
                    </p>
                    {h.nota && <p className="text-xs leading-snug text-zinc-400">{h.nota}</p>}
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-sm text-zinc-500">Nenhum contato registrado ainda.</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
