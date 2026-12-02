import { useState } from 'react';
import { PACOTES } from '../data';
import { copiar, primeiroNome, waLink } from '../crm';
import { brl } from '../utils';
import Modal from './Modal';

const SEMANAS_MES = 4.33;

function calcular({ perdidos, valor, pct, setup, mensalidade }) {
  const prejuizo = perdidos * SEMANAS_MES * valor;
  const recuperado = prejuizo * (pct / 100);
  const liquido = recuperado - mensalidade;
  return {
    prejuizo,
    recuperado,
    liquido,
    retorno: mensalidade > 0 ? recuperado / mensalidade : 0,
    clientesParaPagar: valor > 0 ? Math.max(1, Math.ceil(mensalidade / valor)) : null,
    mesesSetup: liquido > 0 ? setup / liquido : null,
    ano: recuperado * 12 - (setup + mensalidade * 12),
  };
}

const fmtX = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const fmtMeses = (m) => (m < 1 ? `${Math.max(1, Math.round(m * 30))} dias` : `${fmtX(m)} ${m < 1.95 ? 'mês' : 'meses'}`);

function Num({ id, label, value, onChange, prefixo, dica, step = 'any' }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        {prefixo && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500">{prefixo}</span>}
        <input
          id={id}
          type="number"
          min="0"
          step={step}
          inputMode="decimal"
          className={`input ${prefixo ? 'pl-9' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        />
      </div>
      {dica && <p className="mt-1 text-[11px] text-zinc-500">{dica}</p>}
    </div>
  );
}

function Linha({ label, valor, destaque, sub }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <div>
        <p className="text-sm text-zinc-300">{label}</p>
        {sub && <p className="text-[11px] text-zinc-500">{sub}</p>}
      </div>
      <p className={`shrink-0 text-right font-bold tabular-nums ${destaque || 'text-zinc-100'}`}>{valor}</p>
    </div>
  );
}

// Tela grande e simples para mostrar ao cliente no celular.
function Apresentacao({ r, f, cliente, onVoltar }) {
  return (
    <div className="space-y-3 text-center">
      <p className="text-sm text-zinc-400">{cliente ? cliente.nome : 'Seu negócio'}</p>
      <div className="rounded-2xl bg-rose-500/10 p-4">
        <p className="text-sm text-rose-200/80">Hoje, sem resposta rápida, você deixa de ganhar cerca de</p>
        <p className="mt-1 text-4xl font-extrabold text-rose-300">{brl(Math.round(r.prejuizo))}</p>
        <p className="text-sm text-rose-200/80">por mês</p>
      </div>
      <div className="rounded-2xl bg-emerald-500/10 p-4">
        <p className="text-sm text-emerald-200/80">Recuperando só {f.pct}% disso</p>
        <p className="mt-1 text-4xl font-extrabold text-emerald-300">+{brl(Math.round(r.recuperado))}</p>
        <p className="text-sm text-emerald-200/80">por mês</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/5 p-3">
          <p className="text-xs text-zinc-400">Investimento</p>
          <p className="mt-1 text-xl font-bold">{brl(f.mensalidade)}</p>
          <p className="text-xs text-zinc-500">por mês</p>
        </div>
        <div className="rounded-2xl bg-amber-400/10 p-3">
          <p className="text-xs text-amber-200/80">Retorno</p>
          <p className="mt-1 text-xl font-bold text-amber-300">{fmtX(r.retorno)}x</p>
          <p className="text-xs text-zinc-500">o que você paga</p>
        </div>
      </div>
      {r.clientesParaPagar && (
        <p className="rounded-2xl bg-white/5 p-3 text-sm text-zinc-300">
          Basta recuperar <b className="text-amber-300">{r.clientesParaPagar} cliente{r.clientesParaPagar > 1 ? 's' : ''} por mês</b> para pagar a mensalidade.
        </p>
      )}
      <button className="btn-ghost w-full" onClick={onVoltar}>Voltar aos números</button>
    </div>
  );
}

export default function Calculator({ cliente, perfil, onSalvarDor, onClose }) {
  const pacoteBase = PACOTES.find((p) => p.id === (cliente?.pacote || 'Atendente IA')) || PACOTES[1];
  const [f, setF] = useState(() => ({
    perdidos: 3,
    valor: 200,
    pct: 30,
    setup: Number(cliente?.setup) || pacoteBase.setup,
    mensalidade: Number(cliente?.mensalidade) || pacoteBase.mensalidade,
  }));
  const [apresentar, setApresentar] = useState(false);
  const [aviso, setAviso] = useState('');
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const n = (v) => Number(v) || 0;
  const r = calcular({ perdidos: n(f.perdidos), valor: n(f.valor), pct: n(f.pct), setup: n(f.setup), mensalidade: n(f.mensalidade) });

  const dorCadastrada = Number(cliente?.dor) || 0;
  const usarDor = () => {
    if (!n(f.valor)) return;
    set('perdidos', Math.round((dorCadastrada / (n(f.valor) * SEMANAS_MES)) * 10) / 10);
  };

  const flash = (t) => {
    setAviso(t);
    setTimeout(() => setAviso(''), 1800);
  };

  const resumo = [
    `Oi${cliente?.contato ? `, ${primeiroNome(cliente.contato)}` : ''}! Fiz a conta que comentamos:`,
    '',
    `• Hoje: cerca de ${fmtX(n(f.perdidos))} cliente(s) por semana sem resposta = ~${brl(Math.round(r.prejuizo))} por mês`,
    `• Se o atendente recuperar só ${n(f.pct)}% disso: +${brl(Math.round(r.recuperado))} por mês`,
    `• Investimento: ${brl(n(f.mensalidade))}/mês (+ ${brl(n(f.setup))} de instalação, uma vez)`,
    r.clientesParaPagar ? `• A mensalidade se paga com ${r.clientesParaPagar} cliente(s) recuperado(s) por mês` : null,
    '',
    'Faz sentido pra você?',
  ]
    .filter((x) => x !== null)
    .join('\n');

  return (
    <Modal title={apresentar ? 'Quanto você ganha' : 'Calculadora de retorno'} onClose={onClose}>
      {apresentar ? (
        <Apresentacao r={r} f={{ ...f, pct: n(f.pct), mensalidade: n(f.mensalidade) }} cliente={cliente} onVoltar={() => setApresentar(false)} />
      ) : (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-zinc-400">
            Use os números que <b className="text-zinc-200">o cliente falou</b> no diagnóstico. A conta é dele, não sua — por isso ele acredita.
          </p>

          {dorCadastrada > 0 && (
            <button className="w-full rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-left text-xs text-amber-200" onClick={usarDor}>
              Ele falou em {brl(dorCadastrada)}/mês de prejuízo. <b>Usar esse número →</b>
            </button>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Num id="perdidos" label="Clientes perdidos / semana" value={f.perdidos} onChange={(v) => set('perdidos', v)} dica="por demora ou sem resposta" />
            <Num id="valor" label="Valor de 1 cliente" prefixo="R$" value={f.valor} onChange={(v) => set('valor', v)} dica="quanto ele gasta, em média" />
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label className="label" htmlFor="pct">Quanto o atendente recupera</label>
              <span className="text-sm font-bold text-amber-300">{n(f.pct)}%</span>
            </div>
            <input id="pct" type="range" min="5" max="100" step="5" value={n(f.pct)} onChange={(e) => set('pct', Number(e.target.value))} className="w-full accent-amber-400" />
            <p className="text-[11px] text-zinc-500">Estimativa. Seja conservador: um número baixo que ainda compensa convence mais.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Num id="calc-setup" label="Instalação (1x)" prefixo="R$" value={f.setup} onChange={(v) => set('setup', v)} />
            <Num id="calc-mens" label="Mensalidade" prefixo="R$" value={f.mensalidade} onChange={(v) => set('mensalidade', v)} />
          </div>

          <div className="divide-y divide-white/5 rounded-2xl bg-zinc-950/60 px-4 py-1">
            <Linha label="Prejuízo hoje" sub="por mês" valor={brl(Math.round(r.prejuizo))} destaque="text-rose-300" />
            <Linha label={`Recuperado (${n(f.pct)}%)`} sub="por mês" valor={`+${brl(Math.round(r.recuperado))}`} destaque="text-emerald-300" />
            <Linha label="Ganho líquido" sub="recuperado − mensalidade" valor={brl(Math.round(r.liquido))} destaque={r.liquido >= 0 ? 'text-emerald-300' : 'text-rose-300'} />
            <Linha label="Retorno" sub="para cada R$1 de mensalidade" valor={`${fmtX(r.retorno)}x`} destaque="text-amber-300" />
            {r.clientesParaPagar && <Linha label="Paga a mensalidade com" valor={`${r.clientesParaPagar} cliente${r.clientesParaPagar > 1 ? 's' : ''}/mês`} />}
            <Linha label="Instalação se paga em" valor={r.mesesSetup ? fmtMeses(r.mesesSetup) : '—'} />
            <Linha label="Saldo em 12 meses" sub="já descontando tudo" valor={brl(Math.round(r.ano))} destaque={r.ano >= 0 ? 'text-emerald-300' : 'text-rose-300'} />
          </div>

          {r.liquido < 0 && (
            <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              Com esses números não compensa para ele. Talvez o pacote Presença faça mais sentido — ou o lead não é qualificado.
            </p>
          )}

          <button className="btn-gold w-full py-3" onClick={() => setApresentar(true)}>Mostrar para o cliente</button>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost" onClick={async () => (await copiar(resumo)) && flash('Resumo copiado')}>Copiar resumo</button>
            <a href={waLink(cliente?.whatsapp, resumo)} target="_blank" rel="noreferrer" className="btn bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25">
              WhatsApp
            </a>
          </div>
          {cliente && onSalvarDor && (
            <button
              className="btn-ghost w-full text-xs"
              onClick={() => {
                onSalvarDor(Math.round(r.prejuizo));
                flash('Dor salva na ficha');
              }}
            >
              Salvar {brl(Math.round(r.prejuizo))}/mês como a dor na ficha
            </button>
          )}
          {aviso && <p className="text-center text-xs font-semibold text-emerald-300">✓ {aviso}</p>}
        </div>
      )}
    </Modal>
  );
}
