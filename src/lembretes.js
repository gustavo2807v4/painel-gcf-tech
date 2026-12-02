// Item 9 — lembretes.
// Limite honesto da web: sem servidor, o navegador não garante notificação com o app FECHADO.
// Por isso há duas camadas:
//   1) Notificações do app: disparam quando o painel está aberto ou em segundo plano.
//   2) Arquivo .ics: eventos recorrentes com alarme na agenda do celular — funcionam sempre.
import { MANTRAS, METAS } from './data';
import { addDays, dia, metaFeita, parseKey, startOfWeek } from './utils';

export const LEMBRETES_PADRAO = { ativo: false, manha: '08:30', tarde: '17:00', sexta: '16:00', enviados: {} };

export const suportaNotificacao = () => typeof window !== 'undefined' && 'Notification' in window;

export async function pedirPermissao() {
  if (!suportaNotificacao()) return 'indisponivel';
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export async function notificar(titulo, corpo, tag) {
  if (!suportaNotificacao() || Notification.permission !== 'granted') return false;
  const opts = { body: corpo, icon: '/icon-192.png', badge: '/icon-192.png', tag, renotify: true };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) await reg.showNotification(titulo, opts);
    else new Notification(titulo, opts);
    return true;
  } catch {
    return false;
  }
}

const minutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

function faltando(history, today) {
  const e = dia(history, today);
  return METAS.filter((m) => !metaFeita(m, e)).map((m) => (m.alvo ? `${m.alvo - Math.min(m.alvo, Number(e[m.id]) || 0)} ${m.label.toLowerCase()}` : m.label.toLowerCase()));
}

// Quais lembretes estão "vencidos" agora e ainda não foram enviados hoje.
// Janela de 3h depois do horário: abrir o app à noite não dispara o lembrete da manhã.
export function lembretesDevidos({ cfg, now, today, history, agendaHoje, revisoes }) {
  if (!cfg.ativo) return [];
  const wd = parseKey(today).getDay();
  const util = wd >= 1 && wd <= 5;
  const agora = now.getHours() * 60 + now.getMinutes();
  const enviados = cfg.enviados?.[today] || [];
  const na = (hhmm) => agora >= minutos(hhmm) && agora < minutos(hhmm) + 180;
  const out = [];
  const falta = faltando(history, today);

  if (util && na(cfg.manha) && !enviados.includes('manha')) {
    out.push({
      slot: 'manha',
      titulo: 'Bom dia! Bora plantar 🌱',
      corpo: `${agendaHoje ? `${agendaHoje} contato${agendaHoje > 1 ? 's' : ''} na agenda hoje. ` : ''}Metas: 5 abordagens, 3 follow-ups, 1 teste da dor. “${MANTRAS[wd].texto}”`,
    });
  }
  if (util && na(cfg.tarde) && !enviados.includes('tarde') && falta.length) {
    out.push({ slot: 'tarde', titulo: 'Ainda dá tempo hoje 💪', corpo: `Falta: ${falta.join(', ')}.` });
  }
  if (wd === 5 && na(cfg.sexta) && !enviados.includes('sexta') && !revisoes?.[startOfWeek(today)]) {
    out.push({ slot: 'sexta', titulo: 'Revisão de sexta 📋', corpo: '5 minutos: números da semana, pipeline e o foco da próxima.' });
  }
  return out;
}

// ---------- Arquivo .ics (agenda do celular) ----------

const icsData = (k, hhmm) => `${k.replace(/-/g, '')}T${hhmm.replace(':', '')}00`;
const escapar = (t) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

// O DTSTART precisa cair num dia da própria regra (senão a agenda cria uma ocorrência extra).
const SIGLAS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function primeiroDiaValido(k, dias) {
  const ok = dias.split(',');
  for (let i = 0; i < 7; i++) {
    const d = addDays(k, i);
    if (ok.includes(SIGLAS[parseKey(d).getDay()])) return d;
  }
  return k;
}

function evento({ uid, inicio: hoje, hhmm, dias, titulo, descricao, url }) {
  const inicio = primeiroDiaValido(hoje, dias);
  const t = Math.min(minutos(hhmm) + 15, 23 * 60 + 59); // evento de 15 min
  const fimH = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  return [
    'BEGIN:VEVENT',
    `UID:${uid}@painel-gcf-tech`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${icsData(inicio, hhmm)}`,
    `DTEND:${icsData(inicio, fimH)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${dias}`,
    `SUMMARY:${escapar(titulo)}`,
    `DESCRIPTION:${escapar(descricao + (url ? `\n\nAbrir o painel: ${url}` : ''))}`,
    url ? `URL:${url}` : null,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapar(titulo)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
  ].filter(Boolean);
}

export function gerarIcs(cfg, today, url) {
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GCF Tech//Painel//PT-BR',
    'CALSCALE:GREGORIAN',
    ...evento({
      uid: 'metas-manha', inicio: today, hhmm: cfg.manha, dias: 'MO,TU,WE,TH,FR',
      titulo: '🌱 Metas do dia — GCF Tech',
      descricao: '5 abordagens, 3 follow-ups, 1 teste da dor, estudo e 1 conteúdo. Veja "Quem chamar hoje" no painel.', url,
    }),
    ...evento({
      uid: 'metas-tarde', inicio: today, hhmm: cfg.tarde, dias: 'MO,TU,WE,TH,FR',
      titulo: '💪 Checar metas — GCF Tech',
      descricao: 'Falta alguma meta? Dia ruim: só as 5 abordagens já valem.', url,
    }),
    ...evento({
      uid: 'revisao-sexta', inicio: today, hhmm: cfg.sexta, dias: 'FR',
      titulo: '📋 Revisão de sexta — GCF Tech',
      descricao: 'Números da semana, pipeline (quem avançou, esfriou, cobrar) e o foco da próxima semana.', url,
    }),
    'END:VCALENDAR',
  ];
  return linhas.join('\r\n');
}

export function baixar(nome, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
