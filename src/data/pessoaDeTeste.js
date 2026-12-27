import { acessoDe } from './acessos';
import { lerBanco, mudarBanco } from './bancoLocal';

/*
 * Quem está usando o site antes do login com Google. Sai junto com ele. Cada aba do navegador guarda
 * a sua pessoa, para dar para testar duas ao mesmo tempo.
 */

const CHAVE = 'agenda-eev:pessoa';
const VISITANTE = 'visitante';

/** Devolve null para visitante, e também para quem excluiu a conta. */
export function lerPessoa() {
  const id = sessionStorage.getItem(CHAVE) ?? 'victor';
  const pessoa = lerBanco().pessoas.find((p) => p.id === id);
  return pessoa ? acessoDe(pessoa) : null;
}

export function entrarComo(id) {
  sessionStorage.setItem(CHAVE, id);
}

export function virarVisitante() {
  entrarComo(VISITANTE);
}

export function guardarNome(nome) {
  const { id } = lerPessoa();
  mudarBanco(({ pessoas }) => {
    pessoas.find((pessoa) => pessoa.id === id).nome = nome;
  });
}

export function recomecarPessoa() {
  sessionStorage.removeItem(CHAVE);
}
