import { FUNCIONALIDADES, PAPEIS } from './acessosIniciais';
import { lerBanco, mudarBanco } from './bancoLocal';
import { pessoaPode } from '../../utils/acessos';

/** Pessoas, acessos e permissões. No Supabase, só quem gerencia acessos recebe todas as pessoas. */
export async function lerAcessos() {
  const { pessoas, permissoes } = lerBanco();
  return { pessoas, permissoes, papeis: PAPEIS, funcionalidades: FUNCIONALIDADES };
}

/** Responde 'unico-lider', sem mudar nada, quando a liderança ficaria vazia. */
export async function mudarPapeis(id, papeis) {
  return mudarBanco(({ pessoas }) => {
    if (!papeis.includes('eevadm') && ehUnicoLider(pessoas, id)) return 'unico-lider';
    pessoas.find((pessoa) => pessoa.id === id).papeis = papeis;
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
  const lideres = pessoas.filter(({ papeis }) => papeis.includes('eevadm'));
  return lideres.length === 1 && lideres[0].id === id;
}

/** O que o site sabe de quem entrou, no formato da função meu_acesso do banco. */
export function acessoDe(pessoa, permissoes = lerBanco().permissoes) {
  const { id, nome, email } = pessoa;
  return {
    id,
    nome,
    email,
    acessos: PAPEIS.filter(({ codigo }) => pessoa.papeis.includes(codigo)).map(
      (papel) => papel.nome,
    ),
    permissoes: FUNCIONALIDADES.map(({ codigo }) => codigo).filter((codigo) =>
      pessoaPode(pessoa, permissoes, codigo),
    ),
  };
}
