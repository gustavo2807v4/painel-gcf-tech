// Item 10 — backup na nuvem com Supabase.
// Uma linha por usuário na tabela painel_backup (ver supabase/schema.sql), protegida por RLS:
// cada pessoa só lê e grava a própria linha. Login por link mágico no e-mail.
// O SDK do Supabase só é baixado quando a nuvem está configurada (import dinâmico).

const CFG = 'gcf.nuvem.config';

export function lerConfig() {
  let local = {};
  try {
    local = JSON.parse(localStorage.getItem(CFG) || '{}');
  } catch {
    /* config inválida: ignora */
  }
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envChave = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return {
    url: (local.url || envUrl).trim(),
    chave: (local.chave || envChave).trim(),
    doEnv: !local.url && !!envUrl,
  };
}

export function salvarConfig(url, chave) {
  try {
    if (!url && !chave) localStorage.removeItem(CFG);
    else localStorage.setItem(CFG, JSON.stringify({ url: url.trim(), chave: chave.trim() }));
  } catch {
    /* storage bloqueado */
  }
  cliente = null;
}

let cliente = null;
let idCliente = '';
export const temConfig = () => {
  const { url, chave } = lerConfig();
  return !!(url && chave);
};
export async function getCliente() {
  const { url, chave } = lerConfig();
  if (!url || !chave) return null;
  if (!cliente || idCliente !== url + chave) {
    const { createClient } = await import('@supabase/supabase-js');
    cliente = createClient(url, chave);
    idCliente = url + chave;
  }
  return cliente;
}

export function idDispositivo() {
  try {
    let id = localStorage.getItem('gcf.dispositivo');
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())) + '';
      localStorage.setItem('gcf.dispositivo', id);
    }
    return id;
  } catch {
    return 'desconhecido';
  }
}

export async function enviarLink(email) {
  const sb = await getCliente();
  if (!sb) throw new Error('Configure a URL e a chave do Supabase primeiro.');
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
  if (error) throw error;
}

async function usuario() {
  const sb = await getCliente();
  if (!sb) throw new Error('Nuvem não configurada.');
  const { data } = await sb.auth.getSession();
  if (!data.session) throw new Error('Entre com seu e-mail primeiro.');
  return { sb, uid: data.session.user.id };
}

export async function salvarNuvem(dados) {
  const { sb, uid } = await usuario();
  const atualizado_em = new Date().toISOString();
  const { error } = await sb.from('painel_backup').upsert({ user_id: uid, dados, atualizado_em, dispositivo: idDispositivo() });
  if (error) throw error;
  return atualizado_em;
}

export async function lerNuvem() {
  const { sb, uid } = await usuario();
  const { data, error } = await sb.from('painel_backup').select('dados, atualizado_em, dispositivo').eq('user_id', uid).maybeSingle();
  if (error) throw error;
  return data; // null se ainda não houver backup
}

export async function sair() {
  const sb = await getCliente();
  if (sb) await sb.auth.signOut();
}

export const fmtHora = (iso) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
