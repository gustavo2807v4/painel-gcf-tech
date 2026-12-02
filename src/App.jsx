import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStored, useToday } from './hooks';
import { PLACAS, RECOMPENSAS_PADRAO, STATUS, sampleClients } from './data';
import { aoMudarStatus, normCliente, precisaNormalizar, novoCliente, passoAtual, registrarContato, tipoContato } from './crm';
import { addDays, dateKey, dia, parseKey } from './utils';
import { calcularXp, chavesMedalhas, medalhas } from './xp';
import { LEMBRETES_PADRAO, lembretesDevidos, notificar } from './lembretes';
import { useNuvem } from './useNuvem';
import { PatenteCard, Medalhas, Toast, XpChip } from './components/Xp';
import { LembretesCard, NuvemCard } from './components/Ajustes';
import { fmtHora } from './nuvem';
import Dashboard from './components/Dashboard';
import Mantra from './components/Mantra';
import DailyGoals from './components/DailyGoals';
import Clients from './components/Clients';
import Badges from './components/Badges';
import Metrics from './components/Metrics';
import Celebration from './components/Celebration';
import Icon from './components/Icon';
import Studies, { proximaLicao } from './components/Studies';
import { MODULOS } from './estudos/conteudo';
import Agenda from './components/Agenda';
import ClientSheet from './components/ClientSheet';
import Payments, { CobrancasCard } from './components/Payments';
import { HistoricoRevisoes, RevisaoCard, WeeklyReview } from './components/WeeklyReview';

const TABS = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'clientes', label: 'Clientes', icon: 'users' },
  { id: 'estudos', label: 'Estudos', icon: 'book' },
  { id: 'placas', label: 'Placas', icon: 'trophy' },
  { id: 'metricas', label: 'Métricas', icon: 'chart' },
];

export default function App() {
  const today = useToday();
  const [clients, setClients] = useStored('gcf.clients', () => sampleClients(today, addDays));
  const [history, setHistory] = useStored('gcf.daily', {});
  const [rewards, setRewards] = useStored('gcf.rewards', RECOMPENSAS_PADRAO);
  const [seen, setSeen] = useStored('gcf.seenBadges', null);
  const [tab, setTab] = useStored('gcf.tab', 'inicio');
  const [estudos, setEstudos] = useStored('gcf.estudos', { feitas: {}, objecoes: {} });
  const [licaoAberta, setLicaoAberta] = useStored('gcf.licaoAberta', null);
  const [perfil, setPerfil] = useStored('gcf.perfil', { meuNome: 'Gustavo', empresa: 'GCF Tech' });
  const [revisoes, setRevisoes] = useStored('gcf.revisoes', {});
  const [metricasAba, setMetricasAba] = useStored('gcf.metricasAba', 'crescimento');
  const [revisaoSemana, setRevisaoSemana] = useState(null);
  const [clientsView, setClientsView] = useStored('gcf.clientsView', 'pipeline');
  const [msgCliente, setMsgCliente] = useState(null);
  const [fichaId, setFichaId] = useState(null);
  const [celebrate, setCelebrate] = useState(null);

  // Clientes salvos antes da ficha/cadência existir ganham os campos novos.
  useEffect(() => {
    if (clients.some(precisaNormalizar)) setClients((cs) => cs.map((c) => normCliente(c, today)));
  }, [clients, setClients, today]);

  const somaMeta = (meta) => {
    if (!meta) return;
    setHistory((h) => {
      const d = dia(h, today);
      return { ...h, [today]: { ...d, [meta]: (Number(d[meta]) || 0) + 1 } };
    });
  };

  const mudar = (id, fn) => setClients((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  // Todas as alterações de cliente passam por aqui.
  const crm = {
    salvar: (data, id) => {
      if (!id) return setClients((cs) => [...cs, novoCliente(data, today)]);
      mudar(id, (c) => {
        const { status, ...resto } = data;
        const base = { ...c, ...resto, exemplo: false };
        return status !== c.status ? aoMudarStatus(base, status, today) : base;
      });
    },
    excluir: (id) => setClients((cs) => cs.filter((c) => c.id !== id)),
    mover: (id, dir) =>
      mudar(id, (c) => {
        const status = STATUS[STATUS.indexOf(c.status) + dir];
        return status ? aoMudarStatus(c, status, today) : c;
      }),
    registrar: (id, payload) => {
      mudar(id, (c) => registrarContato(c, payload, today));
      somaMeta(tipoContato(payload.tipo).meta);
    },
    // "Feito" na agenda: registra o passo atual da cadência (ou um pós-venda).
    feito: (id) => {
      const c = clients.find((x) => x.id === id);
      if (!c) return;
      const tipo = c.status === 'Fechado' ? 'posvenda' : passoAtual(c)?.tipo || 'followup';
      crm.registrar(id, { tipo });
    },
    reagendar: (id, data) => mudar(id, (c) => ({ ...c, proximoContato: data })),
    pagar: (id, mes, valor) => mudar(id, (c) => ({ ...c, pagamentos: { ...(c.pagamentos || {}), [mes]: { pagoEm: today, valor } } })),
    desfazerPagamento: (id, mes) =>
      mudar(id, (c) => {
        const pagamentos = { ...(c.pagamentos || {}) };
        delete pagamentos[mes];
        return { ...c, pagamentos };
      }),
    atualizar: (id, patch) => mudar(id, (c) => ({ ...c, ...patch })),
  };

  const abrirFicha = (id) => setFichaId(id);
  const ficha = clients.find((c) => c.id === fichaId);

  // ---------- Item 8: XP, patentes e medalhas ----------
  const xp = useMemo(() => calcularXp({ history, clients, estudos, revisoes }, today), [history, clients, estudos, revisoes, today]);
  const listaMedalhas = useMemo(() => medalhas(xp), [xp]);
  const [medalhasVistas, setMedalhasVistas] = useStored('gcf.medalhasVistas', null);
  const [patenteVista, setPatenteVista] = useStored('gcf.patenteVista', null);
  const [toast, setToast] = useState(null);
  const fecharToast = useCallback(() => setToast(null), []);
  useEffect(() => {
    const chaves = chavesMedalhas(listaMedalhas);
    if (medalhasVistas === null || patenteVista === null) {
      // primeira abertura: registra o que já existe sem comemorar
      setMedalhasVistas(chaves);
      setPatenteVista(xp.nivel);
      return;
    }
    if (xp.nivel > patenteVista) {
      setPatenteVista(xp.nivel);
      setToast({ emoji: xp.patente.emoji, titulo: 'Promoção!', texto: `Agora você é ${xp.patente.nome}` });
    } else if (xp.nivel < patenteVista) setPatenteVista(xp.nivel);
    const novas = chaves.filter((k) => !medalhasVistas.includes(k));
    if (novas.length) {
      setMedalhasVistas([...medalhasVistas, ...novas]);
      const [id, degrau] = novas[novas.length - 1].split(':');
      const m = listaMedalhas.find((x) => x.id === id);
      if (xp.nivel <= patenteVista) setToast({ emoji: m.emoji, titulo: 'Medalha nova', texto: `${m.grupo}: ${degrau} ${m.sufixo || ''}`.trim() });
    }
  }, [listaMedalhas, xp, medalhasVistas, patenteVista, setMedalhasVistas, setPatenteVista]);

  // ---------- Item 9: lembretes ----------
  const [lembretes, setLembretes] = useStored('gcf.lembretes', LEMBRETES_PADRAO);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const hoje = dateKey(now);
      const agendaHoje = clients.filter((c) => c.proximoContato && c.proximoContato <= hoje && c.status !== 'Cancelado').length;
      const devidos = lembretesDevidos({ cfg: lembretes, now, today: hoje, history, agendaHoje, revisoes });
      if (!devidos.length) return;
      devidos.forEach((d) => notificar(d.titulo, d.corpo, `gcf-${d.slot}`));
      setLembretes((l) => ({ ...l, enviados: { [hoje]: [...(l.enviados?.[hoje] || []), ...devidos.map((d) => d.slot)] } }));
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [lembretes, clients, history, revisoes, setLembretes]);

  // ---------- Item 10: backup na nuvem ----------
  const importar = (d) => {
    if (Array.isArray(d.clients)) setClients(d.clients);
    if (d.history && typeof d.history === 'object') setHistory(d.history);
    if (d.rewards && typeof d.rewards === 'object') setRewards(d.rewards);
    if (Array.isArray(d.seen)) setSeen(d.seen);
    if (d.perfil && typeof d.perfil === 'object') setPerfil(d.perfil);
    if (d.revisoes && typeof d.revisoes === 'object') setRevisoes(d.revisoes);
    if (d.estudos && typeof d.estudos === 'object') setEstudos(d.estudos);
  };
  const snapshot = { clients, history, rewards, seen, estudos, perfil, revisoes };
  const nuvem = useNuvem(snapshot, importar);

  const ativos = useMemo(() => clients.filter((c) => c.status === 'Fechado').length, [clients]);

  // Desbloqueio automático de placas + celebração só para as novas.
  useEffect(() => {
    const unlocked = PLACAS.filter((p) => ativos >= p.n).map((p) => p.n);
    if (seen === null) {
      setSeen(unlocked); // primeira abertura: não celebra o que já estava desbloqueado
      return;
    }
    const novas = unlocked.filter((n) => !seen.includes(n));
    if (novas.length) {
      setSeen([...seen, ...novas]);
      setCelebrate(PLACAS.find((p) => p.n === Math.max(...novas)));
    }
  }, [ativos, seen, setSeen]);

  const go = (t) => {
    if (t === 'estudos' && tab === 'estudos') setLicaoAberta(null);
    setTab(t);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirLicao = (id) => {
    setLicaoAberta(id);
    setTab('estudos');
  };

  // Concluir uma lição marca a meta "estudo" de hoje.
  const concluirLicao = (id) => {
    setEstudos((e) => ({ ...e, feitas: { ...e.feitas, [id]: today } }));
    setHistory((h) => ({ ...h, [today]: { ...(h[today] || {}), estudo: true } }));
  };

  const prox = proximaLicao(estudos.feitas || {});
  const proxModulo = prox && MODULOS.find((m) => m.id === prox.modulo);

  const dataHoje = parseKey(today).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/icon.svg" alt="" className="h-9 w-9 rounded-xl" />
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight">
              Painel <span className="gold-text">GCF Tech</span>
            </h1>
            <p className="text-xs capitalize text-zinc-500">{dataHoje}</p>
          </div>
        </div>
        <XpChip x={xp} onClick={() => go('placas')} />
      </header>

      {nuvem.remoto && (
        <div className="mb-4 animate-fadein rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4">
          <p className="text-sm font-semibold text-sky-100">☁️ Há um backup mais novo na nuvem</p>
          <p className="mt-0.5 text-xs text-sky-200/70">
            Salvo em {fmtHora(nuvem.remoto.atualizado_em)} por outro aparelho. O backup automático está pausado até você escolher.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="btn bg-sky-400 text-zinc-950" onClick={nuvem.usarRemoto}>Usar o da nuvem</button>
            <button className="btn-ghost" onClick={() => confirm('Manter os dados deste aparelho e sobrescrever o backup da nuvem?') && nuvem.manterLocal()}>
              Manter os daqui
            </button>
          </div>
        </div>
      )}

      <main key={tab + (licaoAberta || '')} className="animate-fadein space-y-4">
        {tab === 'inicio' && (
          <>
            <Dashboard clients={clients} today={today} onVerPlacas={() => go('placas')} />
            <RevisaoCard revisoes={revisoes} today={today} onFazer={setRevisaoSemana} />
            <Agenda clients={clients} today={today} perfil={perfil} crm={crm} onAbrir={abrirFicha} />
            <CobrancasCard
              clients={clients}
              today={today}
              perfil={perfil}
              crm={crm}
              onAbrir={abrirFicha}
              onVerTudo={() => {
                setMetricasAba('financeiro');
                go('metricas');
              }}
            />
            <Mantra today={today} />
            {prox && (
              <button
                onClick={() => abrirLicao(prox.id)}
                className="card flex w-full items-center gap-3 text-left transition hover:border-amber-400/30"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-400/10 text-2xl">{proxModulo.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-zinc-400">Estudo de hoje · {prox.min} min</p>
                  <p className="truncate font-semibold">{prox.titulo}</p>
                  <p className="truncate text-xs text-zinc-500">{prox.resumo}</p>
                </div>
                <Icon name="right" className="h-4 w-4 shrink-0 text-zinc-500" />
              </button>
            )}
            <DailyGoals today={today} history={history} setHistory={setHistory} onAbrirLicao={abrirLicao} />
          </>
        )}
        {tab === 'clientes' && (
          <Clients
            clients={clients}
            today={today}
            crm={crm}
            onAbrir={abrirFicha}
            view={clientsView}
            setView={setClientsView}
            perfil={perfil}
            setPerfil={setPerfil}
            msgCliente={msgCliente}
            setMsgCliente={setMsgCliente}
          />
        )}
        {tab === 'estudos' && (
          <Studies
            estudos={estudos}
            setEstudos={setEstudos}
            licaoAberta={licaoAberta}
            setLicaoAberta={setLicaoAberta}
            onConcluir={concluirLicao}
          />
        )}
        {tab === 'placas' && (
          <>
            <PatenteCard x={xp} />
            <Badges ativos={ativos} rewards={rewards} setRewards={setRewards} />
            <Medalhas lista={listaMedalhas} />
          </>
        )}
        {tab === 'metricas' && (
          <Metrics
            today={today}
            history={history}
            clients={clients}
            store={{ clients, history, rewards, seen, estudos, perfil, revisoes }}
            aba={metricasAba}
            setAba={setMetricasAba}
            financeiro={<Payments clients={clients} today={today} perfil={perfil} crm={crm} onAbrir={abrirFicha} />}
            revisoes={<HistoricoRevisoes revisoes={revisoes} today={today} onFazer={setRevisaoSemana} />}
            onImport={importar}
            ajustes={
              <>
                <NuvemCard nuvem={nuvem} />
                <LembretesCard cfg={lembretes} setCfg={setLembretes} today={today} />
              </>
            }
            onClearExamples={() => setClients((cs) => cs.filter((c) => !c.exemplo))}
            onReset={() => {
              setClients([]);
              setHistory({});
              setRewards(RECOMPENSAS_PADRAO);
              setSeen([]);
              setEstudos({ feitas: {}, objecoes: {} });
              setRevisoes({});
            }}
          />
        )}
      </main>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.06] bg-zinc-950/85 backdrop-blur-xl">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => go(t.id)}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  on ? 'text-amber-300' : 'text-zinc-500 hover:text-zinc-300'
                }`}
                aria-current={on ? 'page' : undefined}
              >
                <Icon name={t.icon} className={`h-5 w-5 transition ${on ? 'scale-110' : ''}`} />
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>

      {revisaoSemana && (
        <WeeklyReview
          key={revisaoSemana}
          semana={revisaoSemana}
          today={today}
          clients={clients}
          history={history}
          estudos={estudos}
          existente={revisoes[revisaoSemana]}
          onSalvar={(r) => setRevisoes((rv) => ({ ...rv, [revisaoSemana]: r }))}
          onClose={() => setRevisaoSemana(null)}
          onAbrir={(id) => {
            setRevisaoSemana(null);
            abrirFicha(id);
          }}
        />
      )}

      {ficha && (
        <ClientSheet
          key={ficha.id}
          c={ficha}
          today={today}
          perfil={perfil}
          crm={crm}
          onClose={() => setFichaId(null)}
          onMensagens={() => {
            setMsgCliente(ficha.id);
            setClientsView('mensagens');
            setFichaId(null);
            go('clientes');
          }}
        />
      )}

      {toast && <Toast toast={toast} onClose={fecharToast} />}

      {celebrate && (
        <Celebration placa={celebrate} recompensa={rewards[celebrate.n]} onClose={() => setCelebrate(null)} />
      )}
    </div>
  );
}
