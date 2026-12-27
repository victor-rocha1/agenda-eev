import { FUNCIONALIDADES, PAPEIS } from './acessosIniciais';
import { lerBanco, mudarBanco } from './bancoLocal';
import { codigoDoPapel, temPermissao } from '../utils/acessos';

/** Pessoas, acessos e permissões. No Supabase, só quem gerencia acessos recebe todas as pessoas. */
export async function lerAcessos() {
  const { pessoas, permissoes } = lerBanco();
  return { pessoas, permissoes, papeis: PAPEIS, funcionalidades: FUNCIONALIDADES };
}

/** Responde 'unico-lider', sem mudar nada, quando a liderança ficaria vazia. */
export async function mudarPapel(id, papel) {
  return mudarBanco(({ pessoas }) => {
    if (papel !== 'eevadm' && ehUnicoLider(pessoas, id)) return 'unico-lider';
    pessoas.find((pessoa) => pessoa.id === id).papel = papel === 'membro' ? null : papel;
    return 'salvo';
  });
}

/** Troca a tabela inteira. */
export async function salvarPermissoes(permissoes) {
  mudarBanco((banco) => {
    banco.permissoes = permissoes;
  });
}

export function ehUnicoLider(pessoas, id) {
  const lideres = pessoas.filter(({ papel }) => papel === 'eevadm');
  return lideres.length === 1 && lideres[0].id === id;
}

/** O que o site sabe de quem entrou, no formato da função meu_acesso do banco. */
export function acessoDe({ id, nome, email, papel }, permissoes = lerBanco().permissoes) {
  const codigo = codigoDoPapel(papel);
  return {
    id,
    nome,
    email,
    papel: codigo,
    nome_do_papel: PAPEIS.find((p) => p.codigo === codigo).nome,
    permissoes: FUNCIONALIDADES.map((f) => f.codigo).filter((f) =>
      temPermissao(permissoes, codigo, f),
    ),
  };
}
