import { useEffect, useRef, useState } from 'react';
import { useStored } from './hooks';
import { enviarLink, getCliente, idDispositivo, lerNuvem, salvarNuvem, sair as sairNuvem } from './nuvem';

const msgErro = (e) => {
  const t = e?.message || String(e);
  if (/relation .*painel_backup|does not exist|schema cache/i.test(t)) return 'Tabela não encontrada: rode o supabase/schema.sql no SQL Editor do Supabase.';
  if (/Failed to fetch|NetworkError/i.test(t)) return 'Sem conexão com o Supabase agora. Tento de novo na próxima alteração.';
  if (/rate limit/i.test(t)) return 'Muitos e-mails em pouco tempo. Espere um minuto e tente de novo.';
  return t;
};

// Sincroniza o "snapshot" (todos os dados do painel) com o Supabase.
// Regra de segurança: depois de entrar, primeiro LÊ a nuvem. Se lá existir um backup mais novo vindo de
// outro aparelho, o backup automático fica pausado até você escolher restaurar ou manter os dados daqui.
export function useNuvem(snapshot, onRestaurar) {
  const [versao, setVersao] = useState(0);
  const [sessao, setSessao] = useState(null);
  const [ultimo, setUltimo] = useStored('gcf.nuvem.ultimo', null);
  const [auto, setAuto] = useStored('gcf.nuvem.auto', true);
  const [verificado, setVerificado] = useState(false);
  const [remoto, setRemoto] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const ultimoRef = useRef(ultimo);
  ultimoRef.current = ultimo;
  const enviadoRef = useRef(null);

  const json = JSON.stringify(snapshot);

  // Sessão
  useEffect(() => {
    let vivo = true;
    let sub = null;
    getCliente()
      .then((sb) => {
        if (!vivo) return;
        if (!sb) return setSessao(null);
        sb.auth.getSession().then(({ data }) => vivo && setSessao(data.session));
        sub = sb.auth.onAuthStateChange((_evento, s) => vivo && setSessao(s)).data.subscription;
      })
      .catch((e) => vivo && setErro(msgErro(e)));
    return () => {
      vivo = false;
      sub?.unsubscribe();
    };
  }, [versao]);

  // Ao entrar: confere se a nuvem tem algo mais novo de outro aparelho.
  const uid = sessao?.user?.id;
  useEffect(() => {
    setVerificado(false);
    setRemoto(null);
    if (!uid) return undefined;
    let vivo = true;
    lerNuvem()
      .then((r) => {
        if (!vivo) return;
        if (r && r.dispositivo !== idDispositivo() && (!ultimoRef.current || r.atualizado_em > ultimoRef.current)) setRemoto(r);
        setVerificado(true);
        setErro('');
      })
      .catch((e) => vivo && setErro(msgErro(e)));
    return () => {
      vivo = false;
    };
  }, [uid]);

  const salvarAgora = async () => {
    setOcupado(true);
    try {
      const t = await salvarNuvem(JSON.parse(json));
      enviadoRef.current = json;
      setUltimo(t);
      setErro('');
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setOcupado(false);
    }
  };

  // Backup automático 4s depois da última alteração.
  useEffect(() => {
    if (!uid || !auto || !verificado || remoto || json === enviadoRef.current) return undefined;
    const id = setTimeout(salvarAgora, 4000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [json, uid, auto, verificado, remoto]);

  const restaurar = async (r) => {
    setOcupado(true);
    try {
      const dado = r || (await lerNuvem());
      if (!dado) {
        setAviso('Ainda não há backup na nuvem.');
        return;
      }
      onRestaurar(dado.dados);
      enviadoRef.current = null;
      setUltimo(dado.atualizado_em);
      setRemoto(null);
      setVerificado(true);
      setAviso('Dados restaurados da nuvem.');
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setOcupado(false);
    }
  };

  return {
    sessao,
    ultimo,
    auto,
    setAuto,
    ocupado,
    erro,
    aviso,
    remoto,
    status: !uid ? '' : remoto ? 'Backup automático pausado: escolha qual versão manter.' : auto ? 'Backup automático ligado.' : 'Backup automático desligado.',
    reconectar: () => setVersao((v) => v + 1),
    entrar: async (email) => {
      setOcupado(true);
      setErro('');
      try {
        await enviarLink(email);
        setAviso(`Link enviado para ${email}. Abra o e-mail neste aparelho.`);
      } catch (e) {
        setErro(msgErro(e));
      } finally {
        setOcupado(false);
      }
    },
    salvarAgora,
    restaurar: () => restaurar(),
    usarRemoto: () => restaurar(remoto),
    manterLocal: () => {
      setUltimo(remoto.atualizado_em);
      setRemoto(null);
    },
    sair: async () => {
      await sairNuvem();
      setAviso('');
    },
  };
}
