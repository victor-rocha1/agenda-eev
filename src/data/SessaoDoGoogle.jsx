import { useCallback, useEffect, useState } from 'react';
import { ehUltimoLider, pedir, pedirOu, supabase } from './cliente';
import { ContextoDaSessao } from './sessao';
import { ENDERECOS } from '../utils/enderecos';
import { useLeitura } from '../utils/hooks';

/** Depois disso a pessoa entra com o Google de novo. Sozinho, o Supabase nunca encerra a sessão. */
const DIAS_CONECTADO = 30;

/** Quem entrou com o Google. O que a pessoa pode vem do banco, e nunca do Google. */
export default function SessaoDoGoogle({ children }) {
  // Vazio enquanto o Supabase confere se alguém já entrou neste navegador, e null para visitante.
  const [id, setId] = useState();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, sessao) => {
      const venceu = sessao !== null && diasDesdeOLogin(sessao) >= DIAS_CONECTADO;
      setId(venceu ? null : (sessao?.user.id ?? null));
      // O Supabase trava se for chamado de dentro deste aviso. Sem internet, sai na próxima vez.
      if (venceu) setTimeout(() => sair().catch(() => undefined));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const { leitura, atualizar, tentarDeNovo } = useLeitura(useCallback(() => lerAcesso(id), [id]));
  const pessoa = leitura.dados;

  const sessao = {
    pessoa,
    situacao: leitura.situacao,
    atualizar,
    tentarDeNovo,
    entrar,
    sair,
    mudarNome: async (nome) => {
      await pedir(supabase.from('usuarios').update({ nome }).eq('id', pessoa.id));
      atualizar();
    },
    excluirConta: async () => {
      const resposta = await pedirOu(supabase.rpc('excluir_minha_conta'), {
        sim: 'excluida',
        nao: 'unico-lider',
        quando: ehUltimoLider,
      });
      if (resposta === 'excluida') await sair();
      return resposta;
    },
  };
  return <ContextoDaSessao value={sessao}>{children}</ContextoDaSessao>;
}

/** O token guarda, em segundos, quando a pessoa passou pelo Google neste aparelho. */
function diasDesdeOLogin({ access_token }) {
  const conteudo = access_token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
  const login = JSON.parse(atob(conteudo)).amr?.[0]?.timestamp;
  return (Date.now() / 1000 - login) / (24 * 60 * 60);
}

/** O navegador vai para o Google e volta para a página Entrar, com a pessoa ou com o motivo. */
function entrar() {
  return pedir(
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${ENDERECOS.entrar}`,
        // Em um aparelho dividido, cada um escolhe a sua conta.
        queryParams: { prompt: 'select_account' },
      },
    }),
  );
}

/** Sai só deste aparelho. */
function sair() {
  return pedir(supabase.auth.signOut({ scope: 'local' }));
}

async function lerAcesso(id) {
  // Continua carregando até o Supabase responder.
  if (id === undefined) return new Promise(() => undefined);
  if (id === null) return null;
  const acesso = await pedir(supabase.rpc('meu_acesso'));
  // A conta foi apagada em outro aparelho.
  if (!acesso) await sair();
  return acesso;
}
