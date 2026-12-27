import { simplificar } from './texto';

/*
 * Uma pessoa pode ter vários papéis, e pode tudo o que eles podem. Quem entrou e ainda não tem
 * nenhum vê o mesmo que o visitante, e aparece com esse nome.
 */

export const SEM_ACESSO = { codigo: 'visitante', nome: 'Visitante' };

/** Os acessos que aparecem na tela para uma pessoa. */
export function acessosDe({ papeis }, todos) {
  if (papeis.length === 0) return [SEM_ACESSO];
  return todos.filter(({ codigo }) => papeis.includes(codigo));
}

export function pessoaPode({ papeis }, permissoes, funcionalidade) {
  return papeis.some((papel) => temPermissao(permissoes, papel, funcionalidade));
}

/** Acha por nome ou e-mail, sem ligar para acento nem maiúscula. */
export function filtrarPessoas(pessoas, { busca, papel }) {
  const procurado = simplificar(busca);
  return pessoas.filter(
    (pessoa) =>
      (papel === 'todos' ||
        (papel === SEM_ACESSO.codigo
          ? pessoa.papeis.length === 0
          : pessoa.papeis.includes(papel))) &&
      [pessoa.nome, pessoa.email].some((texto) => simplificar(texto).includes(procurado)),
  );
}

export function temPermissao(permissoes, papel, funcionalidade) {
  return permissoes.some((p) => p.papel === papel && p.funcionalidade === funcionalidade);
}

/** Liga ou desliga uma permissão. Quem monta a escala também precisa ver a Música. */
export function marcar(permissoes, papel, funcionalidade, ligada) {
  const outra = { montar_musica: 'ver_musica', ver_musica: 'montar_musica' }[funcionalidade];
  const vaiJunto = outra === (ligada ? 'ver_musica' : 'montar_musica');
  const alvos = vaiJunto ? [funcionalidade, outra] : [funcionalidade];
  const resto = permissoes.filter((p) => p.papel !== papel || !alvos.includes(p.funcionalidade));
  return ligada ? [...resto, ...alvos.map((alvo) => ({ papel, funcionalidade: alvo }))] : resto;
}

export function saoIguais(umas, outras) {
  return (
    umas.length === outras.length &&
    umas.every(({ papel, funcionalidade }) => temPermissao(outras, papel, funcionalidade))
  );
}
