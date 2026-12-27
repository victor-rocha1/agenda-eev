import type { Pessoa } from './papel';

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
  Admin: { nome: 'Victor', email: 'victor@exemplo.com', papel: 'eevadm' },
} satisfies Record<string, Pessoa | null>;

export type Perfil = keyof typeof PESSOAS;
export const PERFIS = Object.keys(PESSOAS) as Perfil[];

export function lerPerfil(): Perfil {
  return PERFIS.find((perfil) => perfil === sessionStorage.getItem(CHAVE)) ?? 'Admin';
}

export function guardarPerfil(perfil: Perfil): void {
  sessionStorage.setItem(CHAVE, perfil);
}

const lerNomes = () =>
  JSON.parse(sessionStorage.getItem(CHAVE_DOS_NOMES) ?? '{}') as Partial<Record<Perfil, string>>;

export function lerPessoa(perfil: Perfil = lerPerfil()): Pessoa | null {
  const pessoa = PESSOAS[perfil];
  return pessoa && { ...pessoa, nome: lerNomes()[perfil] ?? pessoa.nome };
}

export function guardarNome(nome: string): void {
  sessionStorage.setItem(CHAVE_DOS_NOMES, JSON.stringify({ ...lerNomes(), [lerPerfil()]: nome }));
}

export function recomecarPerfis(): void {
  sessionStorage.removeItem(CHAVE);
  sessionStorage.removeItem(CHAVE_DOS_NOMES);
}
