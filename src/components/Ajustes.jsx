import { useState } from 'react';
import { baixar, gerarIcs, notificar, pedirPermissao, suportaNotificacao } from '../lembretes';
import { fmtHora, lerConfig, salvarConfig } from '../nuvem';

export function LembretesCard({ cfg, setCfg, today }) {
  const [msg, setMsg] = useState('');
  const perm = suportaNotificacao() ? Notification.permission : 'indisponivel';
  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }));

  const ativar = async () => {
    if (cfg.ativo) return set('ativo', false);
    const p = await pedirPermissao();
    if (p === 'granted') {
      set('ativo', true);
      setMsg('');
    } else if (p === 'indisponivel') setMsg('Este navegador não suporta notificações. Use o arquivo de agenda abaixo.');
    else setMsg('Permissão negada. Libere as notificações do site nas configurações do navegador.');
  };

  return (
    <section className="card space-y-4">
      <div>
        <p className="card-title">🔔 Lembretes</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
          Manhã: metas e quem chamar. Tarde: só se faltar meta. Sexta: revisão (se não tiver feito).
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ['manha', 'Manhã'],
          ['tarde', 'Tarde'],
          ['sexta', 'Sexta'],
        ].map(([k, l]) => (
          <div key={k}>
            <label className="label" htmlFor={`lb-${k}`}>{l}</label>
            <input id={`lb-${k}`} type="time" className="input px-2" value={cfg[k]} onChange={(e) => e.target.value && set(k, e.target.value)} />
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-zinc-950/50 p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Notificações do app</p>
            <p className="text-[11px] text-zinc-500">
              {perm === 'granted' ? 'Permissão concedida.' : perm === 'denied' ? 'Bloqueadas no navegador.' : perm === 'indisponivel' ? 'Não suportado aqui.' : 'Precisa de permissão.'}
            </p>
          </div>
          <button
            onClick={ativar}
            role="switch"
            aria-checked={cfg.ativo}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${cfg.ativo ? 'bg-amber-400' : 'bg-zinc-700'}`}
          >
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${cfg.ativo ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
        {cfg.ativo && (
          <button className="mt-2 text-xs font-semibold text-amber-300" onClick={() => notificar('Teste do Painel GCF Tech ✅', 'Assim vão chegar seus lembretes.', 'teste')}>
            Enviar notificação de teste
          </button>
        )}
        <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
          ⚠️ Chegam quando o painel está aberto ou em segundo plano. Com o app totalmente fechado o navegador não garante — por isso use também a agenda abaixo.
          No iPhone, só funciona com o app instalado na tela inicial (iOS 16.4+).
        </p>
      </div>

      <div className="rounded-2xl bg-zinc-950/50 p-3">
        <p className="text-sm font-semibold">Lembretes na agenda do celular</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
          Baixa um arquivo com 3 eventos recorrentes com alarme (dias úteis de manhã e à tarde, e sexta). Abra o arquivo no celular para adicionar ao Google Agenda ou ao Calendário do iPhone. Esses tocam sempre, mesmo com o app fechado.
        </p>
        <button className="btn-ghost mt-2 w-full" onClick={() => baixar('lembretes-gcf-tech.ics', gerarIcs(cfg, today, window.location.origin), 'text/calendar')}>
          📅 Baixar lembretes para a agenda
        </button>
      </div>
      {msg && <p className="text-xs text-rose-300">{msg}</p>}
    </section>
  );
}

export function NuvemCard({ nuvem }) {
  const cfg = lerConfig();
  const [editando, setEditando] = useState(!cfg.url || !cfg.chave);
  const [url, setUrl] = useState(cfg.doEnv ? '' : cfg.url);
  const [chave, setChave] = useState(cfg.doEnv ? '' : cfg.chave);
  const [email, setEmail] = useState('');
  const { sessao, status, ultimo, auto, setAuto, ocupado, erro, aviso } = nuvem;

  if (editando)
    return (
      <section className="card space-y-3">
        <p className="card-title">☁️ Backup na nuvem</p>
        <p className="text-xs leading-relaxed text-zinc-400">
          Guarda tudo no Supabase (grátis) para não perder nada e usar no celular e no PC. Passo a passo no <code className="text-zinc-300">README.md</code>: criar o projeto, rodar{' '}
          <code className="text-zinc-300">supabase/schema.sql</code> e colar aqui a URL e a chave <b>anon (pública)</b> em Project Settings → API.
        </p>
        <div>
          <label className="label" htmlFor="sb-url">Project URL</label>
          <input id="sb-url" className="input" placeholder="https://xxxx.supabase.co" value={url} onChange={(e) => setUrl(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="sb-key">Chave anon / publishable</label>
          <input id="sb-key" className="input font-mono text-xs" placeholder="eyJ… ou sb_publishable_…" value={chave} onChange={(e) => setChave(e.target.value)} />
          <p className="mt-1 text-[11px] text-zinc-500">Nunca cole a chave service_role aqui.</p>
        </div>
        <div className="flex gap-2">
          {cfg.url && (
            <button className="btn-ghost flex-1" onClick={() => setEditando(false)}>Cancelar</button>
          )}
          <button
            className="btn-gold flex-1"
            disabled={!/^https:\/\/.+/.test(url.trim()) || chave.trim().length < 20}
            onClick={() => {
              salvarConfig(url, chave);
              setEditando(false);
              nuvem.reconectar();
            }}
          >
            Salvar
          </button>
        </div>
      </section>
    );

  return (
    <section className="card space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="card-title">☁️ Backup na nuvem</p>
          <p className="mt-1 text-xs text-zinc-400">
            {sessao ? (
              <>
                Conectado como <b className="text-zinc-200">{sessao.user.email}</b>
              </>
            ) : (
              'Não conectado'
            )}
          </p>
        </div>
        <button className="text-xs text-zinc-500 hover:text-zinc-300" onClick={() => setEditando(true)}>
          configurar
        </button>
      </div>

      {!sessao ? (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            nuvem.entrar(email);
          }}
        >
          <input type="email" required className="input" placeholder="seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn-gold w-full" disabled={ocupado}>Enviar link de acesso</button>
          <p className="text-[11px] text-zinc-500">Abra o link do e-mail neste mesmo aparelho e navegador. Não precisa de senha.</p>
        </form>
      ) : (
        <>
          <div className="rounded-2xl bg-zinc-950/50 p-3 text-sm">
            <p className="text-zinc-300">
              Último backup: <b>{fmtHora(ultimo)}</b>
            </p>
            <p className="text-[11px] text-zinc-500">{status}</p>
            <label className="mt-2 flex items-center gap-2 text-xs text-zinc-300">
              <input type="checkbox" className="accent-amber-400" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
              Backup automático a cada alteração
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost" disabled={ocupado} onClick={nuvem.salvarAgora}>Fazer backup agora</button>
            <button
              className="btn-ghost"
              disabled={ocupado}
              onClick={() => confirm('Substituir os dados deste aparelho pelos da nuvem?') && nuvem.restaurar()}
            >
              Restaurar da nuvem
            </button>
          </div>
          <button className="w-full text-xs text-zinc-500 hover:text-zinc-300" onClick={nuvem.sair}>Sair da conta</button>
        </>
      )}
      {aviso && <p className="text-xs text-emerald-300">{aviso}</p>}
      {erro && <p className="text-xs text-rose-300">{erro}</p>}
    </section>
  );
}
