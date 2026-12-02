import { MANTRAS } from '../data';
import { parseKey } from '../utils';

export default function Mantra({ today }) {
  const m = MANTRAS[parseKey(today).getDay()];
  return (
    <section className="card relative overflow-hidden border-amber-400/10">
      <span className="pointer-events-none absolute -left-1 -top-6 select-none font-serif text-8xl text-amber-400/10">“</span>
      <p className="card-title">Mantra de {m.dia.toLowerCase()}</p>
      <p className="relative mt-2 text-lg font-semibold leading-snug text-zinc-100">{m.texto}</p>
    </section>
  );
}
