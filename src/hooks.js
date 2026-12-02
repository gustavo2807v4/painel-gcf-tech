import { useEffect, useState } from 'react';
import { dateKey } from './utils';

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch {
      /* sem storage ou JSON inválido: usa o valor inicial */
    }
    return typeof initial === 'function' ? initial() : initial;
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage cheio ou bloqueado */
    }
  }, [key, value]);
  return [value, setValue];
}

// Data de hoje (YYYY-MM-DD) que vira à meia-noite mesmo com o app aberto.
export function useToday() {
  const [today, setToday] = useState(dateKey());
  useEffect(() => {
    const tick = () => setToday(dateKey());
    const id = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return today;
}
