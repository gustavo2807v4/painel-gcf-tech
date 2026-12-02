import { msgDoProximo, passoAtual, prazo, preencher, rotuloProximo, waLink } from '../crm';
import { msgPorId } from '../estudos/mensagens';
import { addDays } from '../utils';
import Icon from './Icon';

export default function Agenda({ clients, today, perfil, crm, onAbrir }) {
  const ativos = clients.filter((c) => c.proximoContato && c.status !== 'Cancelado');
  const hoje = ativos.filter((c) => c.proximoContato <= today).sort((a, b) => a.proximoContato.localeCompare(b.proximoContato));
  const semana = addDays(today, 7);
  const proximos = ativos.filter((c) => c.proximoContato > today && c.proximoContato <= semana).length;
  const atrasados = hoje.filter((c) => c.proximoContato < today).length;

  return (
    <section className="card space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="card-title">Quem chamar hoje</p>
          <p className="mt-1 text-sm text-zinc-400">
            {hoje.length ? (
              <>
                {hoje.length} contato{hoje.length > 1 ? 's' : ''}
                {atrasados > 0 && <span className="text-rose-300"> · {atrasados} atrasado{atrasados > 1 ? 's' : ''}</span>}
              </>
            ) : (
              'Agenda de hoje em dia 🎉'
            )}
          </p>
        </div>
        {proximos > 0 && <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-zinc-400">+{proximos} nos próximos 7 dias</span>}
      </div>

      {hoje.length > 0 ? (
        <ul className="space-y-2">
          {hoje.map((c) => {
            const pz = prazo(c.proximoContato, today);
            const p = passoAtual(c);
            const msg = msgPorId(msgDoProximo(c));
            return (
              <li key={c.id} className="rounded-xl border border-white/5 bg-zinc-950/50 p-3">
                <button className="block w-full text-left" onClick={() => onAbrir(c.id)}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-semibold">{c.nome}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${pz.cor}`}>{pz.txt}</span>
                  </div>
                  <p className="text-xs text-amber-300/90">{rotuloProximo(c)}</p>
                  {p && !c.proximaAcao && <p className="mt-0.5 text-xs leading-snug text-zinc-500">{p.acao}</p>}
                </button>
                <div className="mt-2.5 flex gap-2">
                  <a
                    href={waLink(c.whatsapp, msg ? preencher(msg.texto, c, perfil) : '')}
                    target="_blank"
                    rel="noreferrer"
                    className="btn flex-1 bg-emerald-500/15 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/25"
                  >
                    WhatsApp
                  </a>
                  <button className="btn flex-1 bg-amber-400/15 py-1.5 text-xs text-amber-200 hover:bg-amber-400/25" onClick={() => crm.feito(c.id)}>
                    <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /> Feito
                  </button>
                  <button className="btn-ghost py-1.5 text-xs" onClick={() => crm.reagendar(c.id, addDays(today, 1))} title="Passar para amanhã">
                    Amanhã
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-zinc-500">Cadastre novos leads na aba Clientes — eles entram aqui para o primeiro contato.</p>
      )}
      {hoje.length > 0 && (
        <p className="text-[11px] leading-relaxed text-zinc-500">
          <b className="text-zinc-400">WhatsApp</b> abre a conversa com a mensagem da etapa já escrita. <b className="text-zinc-400">Feito</b> registra o
          contato, conta na meta do dia e agenda o próximo passo da cadência.
        </p>
      )}
    </section>
  );
}
