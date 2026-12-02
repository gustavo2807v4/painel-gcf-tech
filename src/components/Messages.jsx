import { useState } from 'react';
import { CATEGORIAS, MENSAGENS } from '../estudos/mensagens';
import { copiar, preencher, waLink } from '../crm';

// Destaca em âmbar os trechos [para completar].
function Texto({ texto }) {
  const partes = texto.split(/(\[[^\]]+\])/g);
  return (
    <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-200">
      {partes.map((p, i) =>
        p.startsWith('[') ? (
          <mark key={i} className="rounded bg-amber-400/20 px-0.5 text-amber-200">
            {p}
          </mark>
        ) : (
          p
        )
      )}
    </p>
  );
}

function Cartao({ m, cliente, perfil }) {
  const [copiado, setCopiado] = useState(false);
  const texto = preencher(m.texto, cliente, perfil);
  const falta = /\[[^\]]+\]/.test(texto);

  return (
    <div className="card space-y-2.5">
      <div>
        <p className="font-semibold leading-tight">{m.titulo}</p>
        <p className="mt-0.5 text-xs text-zinc-500">{m.quando}</p>
      </div>
      <div className="rounded-xl bg-zinc-950/60 p-3">
        <Texto texto={texto} />
      </div>
      {falta && <p className="text-[11px] text-amber-300/80">Complete os trechos em destaque antes de enviar.</p>}
      <div className="flex gap-2">
        <button
          className="btn-ghost flex-1"
          onClick={async () => {
            if (await copiar(texto)) {
              setCopiado(true);
              setTimeout(() => setCopiado(false), 1500);
            }
          }}
        >
          {copiado ? '✓ Copiado' : 'Copiar'}
        </button>
        <a href={waLink(cliente?.whatsapp, texto)} target="_blank" rel="noreferrer" className="btn flex-1 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25">
          WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function Messages({ clients, perfil, setPerfil, clienteId, setClienteId }) {
  const [cat, setCat] = useState('todas');
  const cliente = clients.find((c) => c.id === clienteId) || null;
  const lista = cat === 'todas' ? MENSAGENS : MENSAGENS.filter((m) => m.cat === cat);
  const ordenados = [...clients].filter((c) => c.status !== 'Cancelado').sort((a, b) => a.nome.localeCompare(b.nome));

  return (
    <section className="space-y-3">
      <div className="card space-y-3">
        <div>
          <label className="label" htmlFor="msg-cli">Preencher para o cliente</label>
          <select id="msg-cli" className="input" value={clienteId || ''} onChange={(e) => setClienteId(e.target.value || null)}>
            <option value="">— nenhum (modelo genérico) —</option>
            {ordenados.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome} · {c.status}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="meu-nome">Seu nome</label>
            <input id="meu-nome" className="input" value={perfil.meuNome} onChange={(e) => setPerfil({ ...perfil, meuNome: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="empresa">Empresa</label>
            <input id="empresa" className="input" value={perfil.empresa} onChange={(e) => setPerfil({ ...perfil, empresa: e.target.value })} />
          </div>
        </div>
        {cliente && !cliente.whatsapp && <p className="text-[11px] text-zinc-500">Esse cliente está sem WhatsApp cadastrado: o botão vai pedir o contato.</p>}
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {[{ id: 'todas', label: 'Todas' }, ...CATEGORIAS].map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${cat === c.id ? 'bg-amber-400 text-zinc-950' : 'bg-white/5 text-zinc-400'}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {lista.map((m) => (
        <Cartao key={m.id} m={m} cliente={cliente} perfil={perfil} />
      ))}
    </section>
  );
}
