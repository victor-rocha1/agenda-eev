import { ehUltimoLider, pedir, pedirOu, supabase } from './cliente';

/** Pessoas, acessos e permissões. Só quem gerencia acessos recebe todas as pessoas. */
export async function lerAcessos() {
  const [usuarios, permissoes, papeis, funcionalidades] = await Promise.all([
    pedir(
      supabase.from('usuarios').select('id, nome, email, usuarios_papeis (papel)').order('nome'),
    ),
    pedir(supabase.from('permissoes').select('papel, funcionalidade')),
    pedir(supabase.from('papeis').select('codigo, nome, explicacao').order('ordem')),
    pedir(supabase.from('funcionalidades').select('codigo, nome, explicacao').order('ordem')),
  ]);
  const pessoas = usuarios.map(({ usuarios_papeis, ...pessoa }) => ({
    ...pessoa,
    papeis: usuarios_papeis.map(({ papel }) => papel),
  }));
  return { pessoas, permissoes, papeis, funcionalidades };
}

/** Responde 'unico-lider', sem mudar nada, quando a liderança ficaria vazia. */
export function mudarPapeis(id, papeis) {
  return pedirOu(supabase.rpc('mudar_papeis', { p_usuario: id, p_papeis: papeis }), {
    sim: 'salvo',
    nao: 'unico-lider',
    quando: ehUltimoLider,
  });
}

/** Troca a tabela inteira. */
export async function salvarPermissoes(permissoes) {
  await pedir(supabase.rpc('salvar_permissoes', { p_permissoes: permissoes }));
}
