/*
 * Pessoas de mentira, para usar as telas antes do login com Google. Saem junto com ele. Cada aba do
 * navegador guarda a sua, para dar para testar duas pessoas ao mesmo tempo.
 */

const CHAVE = 'agenda-eev:perfil';
const CHAVE_DOS_NOMES = 'agenda-eev:nomes';

const PESSOAS = {
  Visitante: null,
  Membro: { nome: 'João', email: 'joao@exemplo.com', papel: null },
  Músico: { nome: 'Ana', email: 'ana@exemplo.com', papel: 'eev02' },
  Liderança: { nome: 'Victor', email: 'victor@exemplo.com', papel: 'eevadm' },
};

export const MUSICOS_DE_EXEMPLO = [
  { id: 'ana', nome: 'Ana' },
  { id: 'lucas', nome: 'Lucas' },
  { id: 'pedro', nome: 'Pedro' },
  { id: 'victor', nome: 'Victor' },
];

export const PERFIS = Object.keys(PESSOAS);

export function lerPerfil() {
  return PERFIS.find((perfil) => perfil === sessionStorage.getItem(CHAVE)) ?? 'Liderança';
}

export function guardarPerfil(perfil) {
  sessionStorage.setItem(CHAVE, perfil);
}

const lerNomes = () => JSON.parse(sessionStorage.getItem(CHAVE_DOS_NOMES) ?? '{}');

export function lerPessoa(perfil = lerPerfil()) {
  const pessoa = PESSOAS[perfil];
  return pessoa && { ...pessoa, nome: lerNomes()[perfil] ?? pessoa.nome };
}

export function guardarNome(nome) {
  sessionStorage.setItem(CHAVE_DOS_NOMES, JSON.stringify({ ...lerNomes(), [lerPerfil()]: nome }));
}

export function recomecarPerfis() {
  sessionStorage.removeItem(CHAVE);
  sessionStorage.removeItem(CHAVE_DOS_NOMES);
}
