import { simplificar } from './repertorio';

/* No banco, Membro é o papel vazio. Nas permissões ele tem código, como os outros. */
export const codigoDoPapel = (papel) => papel ?? 'membro';

/** Acha por nome ou e-mail, sem ligar para acento nem maiúscula. */
export function filtrarPessoas(pessoas, { busca, papel }) {
  const procurado = simplificar(busca);
  return pessoas.filter(
    (pessoa) =>
      (papel === 'todos' || papel === codigoDoPapel(pessoa.papel)) &&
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
