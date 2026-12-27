import type { Pessoa } from './papel';

/*
 * Pessoas de mentira, para usar as telas antes do login com Google. Saem junto com ele. Cada aba do
 * navegador guarda a sua, para dar para testar duas pessoas ao mesmo tempo.
 */

const CHAVE = 'agenda-eev:perfil';

export const PERFIS: Record<string, Pessoa | null> = {
  Visitante: null,
  Membro: { nome: 'João', papel: null },
  Músico: { nome: 'Ana', papel: 'eev02' },
  Admin: { nome: 'Victor', papel: 'eevadm' },
};

export function lerPerfil(): string {
  return sessionStorage.getItem(CHAVE) ?? 'Admin';
}

export function guardarPerfil(perfil: string): void {
  sessionStorage.setItem(CHAVE, perfil);
}
