import { useEffect } from 'react';
import confetti from 'canvas-confetti';

export default function Celebration({ placa, recompensa, onClose }) {
  useEffect(() => {
    const cores = ['#fbbf24', '#f59e0b', '#fde68a', '#fb923c', '#ffffff'];
    const fire = (opts) => confetti({ colors: cores, zIndex: 100, disableForReducedMotion: true, ...opts });
    fire({ particleCount: 140, spread: 90, origin: { y: 0.6 } });
    const ms = placa.principal ? 3500 : 1200;
    const end = Date.now() + ms;
    let raf;
    const frame = () => {
      fire({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
      fire({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
      if (Date.now() < end) raf = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [placa]);

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-6 backdrop-blur" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm animate-fadein rounded-3xl border border-amber-400/40 bg-gradient-to-b from-zinc-900 to-amber-950/60 p-7 text-center shadow-[0_0_80px_rgba(245,158,11,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">Placa desbloqueada!</p>
        <div className="my-5 animate-pop text-8xl drop-shadow-[0_0_30px_rgba(251,191,36,0.6)]">{placa.emoji}</div>
        <h2 className="gold-text text-3xl font-extrabold">{placa.nome}</h2>
        <p className="mt-2 text-sm text-zinc-300">{placa.desc}</p>
        <p className="mt-1 text-xs text-zinc-500">
          {placa.n} cliente{placa.n > 1 ? 's' : ''} ativo{placa.n > 1 ? 's' : ''}
        </p>
        {recompensa && (
          <div className="mt-5 rounded-2xl bg-white/5 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">🎁 Sua recompensa</p>
            <p className="mt-1 font-semibold text-amber-200">{recompensa}</p>
          </div>
        )}
        <button className="btn-gold mt-6 w-full py-3 text-base" onClick={onClose}>
          Bora pra próxima! 🚀
        </button>
      </div>
    </div>
  );
}
