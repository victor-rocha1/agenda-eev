/** Compara nomes sem ligar para maiúsculas, acentos e espaços a mais. */
export const simplificar = (texto) =>
  texto.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
