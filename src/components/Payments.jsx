import { useState } from 'react';
import { mrrEm } from '../analise';
import { copiar, preencher, waLink } from '../crm';
import { STATUS_PG, competencias, diasAtraso, resumoFinanceiro } from '../financeiro';
import { msgPorId } from '../estudos/mensagens';
import { brl, fmtData } from '../utils';

const msgCobranca = (k, dias) =>
  k.status === 'atrasado' ? (dias > 7 ? 'cobranca-atraso-2' : 'cobranca-atraso') : k.status === 'hoje' ? 'cobranca-hoje' : 'cobranca-lembrete';

const nomeComp = (mes) =>
  new Date(mes + '-15T12:00').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace('.', '').replace(' de ', '/');

export function LinhaCobranca({ c, k, today, perfil, crm, onAbrir, compacto }) {
  const st = STATUS_PG[k.status];
  const dias = k.status === 'atrasado' ? diasAtraso(k.vencimento, today) : 0;
  const msg = msgPorId(msgCobranca(k, dias));
  const texto = msg ? preencher(msg.texto, c, perfil) : '';
  return (
    <li className="rounded-xl border border-white/5 bg-zinc-950/50 p-3">
      <div className="flex items-start justify-between gap-2">
        <button className="min-w-0 text-left" onClick={() => onAbrir?.(c.id)}>
          <p className="truncate font-semibold">{c.nome}</p>
          <p className="text-xs text-zinc-500">
            {brl(k.valor)} · vence {fmtData(k.vencimento)}
            {!compacto && ` · ref. ${nomeComp(k.mes)}`}
            {k.pagoEm && ` · pago ${fmtData(k.pagoEm)}`}
          </p>
        </button>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${st.cor}`}>
          {k.status === 'atrasado' ? `${dias}d atrasado` : st.label}
        </span>
      </div>
      <div className="mt-2.5 flex gap-2">
        {k.status === 'pago' ? (
          <button className="btn-ghost flex-1 py-1.5 text-xs" onClick={() => crm.desfazerPagamento(c.id, k.mes)}>
            Desfazer pagamento
          </button>
        ) : (
          <>
            <a
              href={waLink(c.whatsapp, texto)}
              target="_blank"
              rel="noreferrer"
              className="btn flex-1 bg-emerald-500/15 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/25"
              title={msg?.titulo}
            >
              {k.status === 'atrasado' ? 'Cobrar' : 'Lembrar'}
            </a>
            <button className="btn flex-1 bg-amber-400/15 py-1.5 text-xs text-amber-200 hover:bg-amber-400/25" onClick={() => crm.pagar(c.id, k.mes, k.valor)}>
              ✓ Recebi
            </button>
          </>
        )}
      </div>
    </li>
  );
}

// Card do Início: só aparece se tiver algo atrasado ou vencendo em até 3 dias.
export function CobrancasCard({ clients, today, perfil, crm, onAbrir, onVerTudo }) {
  const r = resumoFinanceiro(clients, today);
  const itens = [...r.atrasados.map((a) => ({ ...a })), ...r.proximos.map((p) => ({ ...p, dias: 0 }))];
  if (!itens.length) return null;
  return (
    <section className={`card space-y-3 ${r.atrasados.length ? 'border-rose-500/25' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="card-title">Cobranças</p>
          <p className="mt-1 text-sm text-zinc-400">
            {r.atrasados.length > 0 && <span className="text-rose-300">{brl(r.emAtraso)} em atraso · </span>}
            {itens.length} para resolver
          </p>
        </div>
        <button className="text-xs font-semibold text-amber-300" onClick={onVerTudo}>
          Financeiro →
        </button>
      </div>
      <ul className="space-y-2">
        {itens.slice(0, 3).map(({ c, k, dias }) => (
          <LinhaCobranca key={c.id + k.mes} c={c} k={k} today={today} perfil={perfil} crm={crm} onAbrir={onAbrir} compacto />
        ))}
      </ul>
    </section>
  );
}

// Histórico de pagamentos dentro da ficha do cliente.
export function PagamentosCliente({ c, today, crm }) {
  const lista = competencias(c, today).reverse();
  if (!c.primeiroVencimento) return null;
  return (
    <div>
      <p className="label">
        Pagamentos · vencimento todo dia {c.diaVencimento} · 1º em {fmtData(c.primeiroVencimento)}
      </p>
      {lista.length ? (
        <ul className="divide-y divide-white/5 rounded-2xl bg-zinc-950/50">
          {lista.slice(0, 8).map((k) => {
            const st = STATUS_PG[k.status];
            return (
              <li key={k.mes} className="flex items-center gap-3 px-3 py-2">
                <span className="w-14 text-xs capitalize text-zinc-400">{nomeComp(k.mes)}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${st.cor}`}>{st.label}</span>
                <span className="flex-1 text-right text-xs tabular-nums text-zinc-300">{brl(k.valor)}</span>
                <button
                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${k.status === 'pago' ? 'text-zinc-500 hover:text-zinc-300' : 'bg-amber-400/15 text-amber-200'}`}
                  onClick={() => (k.status === 'pago' ? crm.desfazerPagamento(c.id, k.mes) : crm.pagar(c.id, k.mes, k.valor))}
                >
                  {k.status === 'pago' ? 'desfazer' : 'Recebi'}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-zinc-500">Primeira mensalidade vence em {fmtData(c.primeiroVencimento)}.</p>
      )}
    </div>
  );
}

function Resumo({ label, valor, cor, sub }) {
  return (
    <div className="card">
      <p className="card-title">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${cor || ''}`}>{valor}</p>
      {sub && <p className="mt-0.5 text-[11px] text-zinc-500">{sub}</p>}
    </div>
  );
}

export default function Payments({ clients, today, perfil, crm, onAbrir }) {
  const [copiado, setCopiado] = useState(false);
  const r = resumoFinanceiro(clients, today);
  const mrr = mrrEm(clients, today);
  const previsto = r.doMes.reduce((s, { k }) => s + k.valor, 0);

  const relatorio = [
    `Financeiro ${today.slice(5, 7)}/${today.slice(0, 4)}`,
    `MRR contratado: ${brl(mrr)}`,
    `Recebido no mês: ${brl(r.recebidoMes)}`,
    `A receber no mês: ${brl(r.aReceberMes)}`,
    `Em atraso: ${brl(r.emAtraso)}`,
    ...r.atrasados.map(({ c, k, dias }) => `  - ${c.nome}: ${brl(k.valor)} (${dias}d)`),
  ].join('\n');

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Resumo label="MRR contratado" valor={brl(mrr)} cor="text-amber-300" sub="soma das mensalidades ativas" />
        <Resumo label="Recebido no mês" valor={brl(r.recebidoMes)} cor="text-emerald-300" sub={previsto ? `de ${brl(previsto)} previstos` : 'nada previsto ainda'} />
        <Resumo label="A receber no mês" valor={brl(r.aReceberMes)} sub="ainda não pago" />
        <Resumo label="Em atraso" valor={brl(r.emAtraso)} cor={r.emAtraso ? 'text-rose-300' : 'text-zinc-500'} sub={`${r.atrasados.length} cobrança${r.atrasados.length === 1 ? '' : 's'}`} />
      </div>

      {r.atrasados.length > 0 && (
        <div className="card space-y-2 border-rose-500/25">
          <p className="card-title text-rose-300">⚠ Atrasadas</p>
          <ul className="space-y-2">
            {r.atrasados.map(({ c, k, dias }) => (
              <LinhaCobranca key={c.id + k.mes} c={c} k={k} today={today} perfil={perfil} crm={crm} onAbrir={onAbrir} />
            ))}
          </ul>
        </div>
      )}

      <div className="card space-y-2">
        <p className="card-title">Mensalidades deste mês</p>
        {r.doMes.length ? (
          <ul className="space-y-2">
            {r.doMes.map(({ c, k }) => (
              <LinhaCobranca key={c.id + k.mes} c={c} k={k} today={today} perfil={perfil} crm={crm} onAbrir={onAbrir} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-500">Nenhuma mensalidade vence este mês. A primeira cobrança de cada cliente é 1 mês depois do fechamento.</p>
        )}
      </div>

      <div className="card space-y-2 text-xs leading-relaxed text-zinc-400">
        <p>
          <b className="text-zinc-300">Cobrar</b> e <b className="text-zinc-300">Lembrar</b> abrem o WhatsApp com a mensagem certa (lembrete, vence hoje, atraso leve ou firme).
          Complete a [chave] PIX. <b className="text-zinc-300">Recebi</b> dá baixa.
        </p>
        <p>O painel só registra. Para não virar cobrador todo mês, configure a cobrança recorrente no Asaas ou no PIX automático e use isto para conferir.</p>
        <button
          className="btn-ghost w-full"
          onClick={async () => {
            if (await copiar(relatorio)) {
              setCopiado(true);
              setTimeout(() => setCopiado(false), 1500);
            }
          }}
        >
          {copiado ? '✓ Copiado' : 'Copiar resumo financeiro'}
        </button>
      </div>
    </section>
  );
}
