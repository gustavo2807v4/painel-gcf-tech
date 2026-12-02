import { useState } from 'react';
import { META_MRR } from '../data';
import { DIAS_UTEIS_MES, LEADS_POR_CLIENTE_PLANO, atividade30, funil, mesAno, nomeMes, projecao, serieMrr } from '../analise';
import { brl } from '../utils';

const fmtK = (v) => (v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k` : String(Math.round(v)));
// Texto da meta ("R$4k") gerado da configuração: mudar META_MRR em data.js muda a tela toda.
const META_TXT = `R$${fmtK(META_MRR)}`;
const fmt1 = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

// Gráfico de barras do MRR: meses reais (sólidos) + projeção (contorno tracejado) + linha da meta.
function GraficoMrr({ dados, today }) {
  const [sel, setSel] = useState(null);
  const maxV = Math.max(META_MRR * 1.15, ...dados.map((d) => d.mrr));
  const ticks = [0, META_MRR / 2, META_MRR].filter((t) => t <= maxV);
  const y = (v) => `${(v / maxV) * 100}%`;
  const atual = dados.findIndex((d) => d.mes.slice(0, 7) === today.slice(0, 7));
  const foco = sel ?? atual;
  const d = dados[foco];

  return (
    <div>
      <div className="mb-2 flex h-10 items-end justify-between gap-2">
        {d && (
          <div>
            <p className="text-[11px] capitalize text-zinc-500">
              {nomeMes(d.mes)} {d.mes.slice(0, 4)} {d.projetado ? '· projeção' : foco === atual ? '· até hoje' : ''}
            </p>
            <p className="text-lg font-bold tabular-nums text-zinc-100">
              {brl(d.mrr)}
              <span className="text-xs font-normal text-zinc-500">/mês{d.clientes !== undefined && ` · ${d.clientes} cliente${d.clientes === 1 ? '' : 's'}`}</span>
            </p>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {/* eixo y */}
        <div className="relative h-44 w-8 shrink-0 text-right text-[10px] text-zinc-500">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: y(t) }}>
              {fmtK(t)}
            </span>
          ))}
        </div>
        <div className="relative h-44 flex-1">
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-white/[0.06]" style={{ bottom: y(t) }} />
          ))}
          {/* meta */}
          <div className="absolute inset-x-0 z-10 border-t-2 border-dashed border-zinc-400/70" style={{ bottom: y(META_MRR) }}>
            <span className="absolute -top-5 right-0 rounded bg-zinc-900/90 px-1 text-[10px] font-semibold text-zinc-300">Meta {META_TXT}</span>
          </div>
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {dados.map((p, i) => (
              <button
                key={p.mes}
                className="group relative flex h-full flex-1 items-end justify-center"
                onMouseEnter={() => setSel(i)}
                onMouseLeave={() => setSel(null)}
                onFocus={() => setSel(i)}
                onBlur={() => setSel(null)}
                onClick={() => setSel(i)}
                aria-label={`${nomeMes(p.mes)}: ${brl(p.mrr)}${p.projetado ? ' (projeção)' : ''}`}
              >
                <div
                  className={`w-full max-w-[28px] rounded-t transition-[height,opacity] duration-700 ${
                    p.projetado ? 'border-2 border-b-0 border-dashed border-amber-500/70 bg-amber-500/10' : 'bg-amber-500'
                  } ${foco === i ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`}
                  style={{ height: p.mrr > 0 ? `max(${y(p.mrr)}, 4px)` : 0 }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="ml-10 mt-1 flex gap-[2px]">
        {dados.map((p, i) => (
          <span key={p.mes} className={`flex-1 text-center text-[10px] capitalize ${i === foco ? 'font-semibold text-zinc-200' : 'text-zinc-500'}`}>
            {nomeMes(p.mes)}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> MRR real
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-amber-500 bg-amber-500/10" /> Projeção no ritmo atual
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 border-t-2 border-dashed border-zinc-400" /> Meta
        </span>
      </div>
      <table className="sr-only">
        <caption>MRR por mês</caption>
        <tbody>
          {dados.map((p) => (
            <tr key={p.mes}>
              <th>{p.mes.slice(0, 7)}</th>
              <td>{p.mrr}</td>
              <td>{p.projetado ? 'projeção' : 'real'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Funil({ etapas }) {
  const topo = Math.max(1, etapas[0].n);
  return (
    <div className="space-y-1">
      {etapas.map((e, i) => {
        const prev = etapas[i - 1];
        const conv = prev && prev.n ? Math.round((e.n / prev.n) * 100) : null;
        return (
          <div key={e.label}>
            {conv !== null && (
              <p className="py-0.5 pl-1 text-[11px] text-zinc-500">
                ↓ <b className="text-zinc-300">{conv}%</b> avançam
              </p>
            )}
            <div className="flex items-center gap-3">
              <span className="w-28 shrink-0 text-xs text-zinc-300">{e.label}</span>
              <div className="h-6 flex-1 overflow-hidden rounded-md bg-zinc-800/60">
                <div
                  className={`h-full rounded-md transition-[width] duration-700 ${i === etapas.length - 1 ? 'bg-amber-500' : 'bg-amber-500/45'}`}
                  style={{ width: `${e.n ? Math.max(3, (e.n / topo) * 100) : 0}%` }}
                />
              </div>
              <span className="w-6 text-right text-sm font-bold tabular-nums">{e.n}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const PRAZOS = [3, 6, 9];

export default function Growth({ clients, history, today }) {
  const [prazo, setPrazo] = useState(6);
  const proj = projecao(clients, today);
  const serie = serieMrr(clients, today, 6);
  const dados = [...serie, ...proj.pontos.slice(0, 6)];
  const etapas = funil(clients);
  const at = atividade30(history, clients, today);

  const fechados = etapas[3].n;
  const leadsPorCliente = fechados >= 2 ? etapas[0].n / fechados : null;
  const taxa = leadsPorCliente ?? LEADS_POR_CLIENTE_PLANO;
  const clientesMes = proj.faltamClientes / prazo;
  const abordagensDia = (clientesMes * taxa) / DIAS_UTEIS_MES;
  const r = proj.ritmo;

  return (
    <>
      <section className="card">
        <div className="mb-3 flex items-start justify-between gap-2">
          <p className="card-title">Evolução do MRR</p>
          <span className="text-[11px] text-zinc-500">toque nas barras</span>
        </div>
        <GraficoMrr dados={dados} today={today} />

        <div className="mt-4 rounded-xl bg-zinc-950/60 p-3 text-sm leading-relaxed text-zinc-300">
          {proj.falta === 0 ? (
            <p>🥉 Meta de {META_TXT} batida! Próxima placa: R${fmtK(META_MRR * 2)}.</p>
          ) : proj.meses === null ? (
            <p>Feche o primeiro cliente para o painel calcular seu ritmo e prever quando você chega aos {META_TXT}.</p>
          ) : (
            <>
              <p>
                Ritmo atual: <b className="text-zinc-100">{fmt1(r.porMes)} cliente{r.porMes >= 1.95 ? 's' : ''}/mês</b>. Faltam{' '}
                <b className="text-zinc-100">{proj.faltamClientes} clientes</b> (ticket médio {brl(Math.round(proj.ticket))}).
              </p>
              <p className="mt-1">
                Nesse ritmo, você chega aos {META_TXT} em <b className="text-amber-300">{mesAno(proj.mesMeta)}</b>.
              </p>
              {r.fechados < 3 && <p className="mt-1 text-[11px] text-zinc-500">Estimativa com poucos fechamentos ({r.fechados}) — fica mais precisa com o tempo.</p>}
            </>
          )}
        </div>
      </section>

      <section className="card">
        <p className="card-title mb-3">Funil de conversão</p>
        <Funil etapas={etapas} />
        <p className="mt-3 text-xs leading-relaxed text-zinc-400">
          {leadsPorCliente
            ? `Hoje, a cada ${fmt1(leadsPorCliente)} leads cadastrados, 1 vira cliente.`
            : 'Com 2 ou mais clientes fechados, o painel calcula quantos leads você precisa por cliente.'}{' '}
          Conta todos os leads que já passaram por cada etapa, inclusive os cancelados.
        </p>
        <p className="mt-2 text-[11px] text-zinc-500">
          Onde a % cai mais é onde treinar: Leads → Diagnóstico = abordagem; Diagnóstico → Proposta = demo; Proposta → Fechado = objeções e fechamento.
        </p>
      </section>

      <section className="card">
        <p className="card-title mb-3">Últimos 30 dias: atividade → resultado</p>
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            ['Abordagens', at.prospects],
            ['Demos', at.demos],
            ['Propostas', at.propostas],
            ['Fechados', at.fechados],
          ].map(([l, v], i) => (
            <div key={l} className={`rounded-xl p-2 ${i === 3 ? 'bg-amber-400/10' : 'bg-zinc-950/60'}`}>
              <p className={`text-xl font-bold tabular-nums ${i === 3 ? 'text-amber-300' : ''}`}>{v}</p>
              <p className="text-[10px] text-zinc-500">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {proj.falta > 0 && (
        <section className="card border-amber-400/15">
          <p className="card-title">Plano para chegar aos {META_TXT}</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-sm text-zinc-400">Quero chegar em</span>
            {PRAZOS.map((p) => (
              <button
                key={p}
                onClick={() => setPrazo(p)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${prazo === p ? 'bg-amber-400 text-zinc-950' : 'bg-white/5 text-zinc-400'}`}
              >
                {p} meses
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-zinc-950/60 p-3">
              <p className="text-2xl font-bold tabular-nums">{fmt1(clientesMes)}</p>
              <p className="text-[11px] text-zinc-500">clientes fechados por mês</p>
            </div>
            <div className="rounded-xl bg-amber-400/10 p-3">
              <p className="text-2xl font-bold tabular-nums text-amber-300">{Math.ceil(abordagensDia)}</p>
              <p className="text-[11px] text-zinc-500">abordagens novas por dia útil</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
            {proj.faltamClientes} clientes ÷ {prazo} meses, com{' '}
            {leadsPorCliente ? `a sua taxa real (1 a cada ${fmt1(leadsPorCliente)} leads)` : `a estimativa do plano (1 a cada ${LEADS_POR_CLIENTE_PLANO} leads)`} e{' '}
            {DIAS_UTEIS_MES} dias úteis por mês.
            {Math.ceil(abordagensDia) > 5 ? ' Acima da meta diária de 5: aumente as abordagens ou melhore a conversão.' : ' A meta diária de 5 abordagens cobre isso.'}
          </p>
        </section>
      )}
    </>
  );
}
