import type { Database } from '../banco/tipos';

/** Vazio é usuário comum. Só muda direto no banco. */
export type Papel = Database['public']['Enums']['papel_de_usuario'] | null;

export interface Pessoa {
  nome: string;
  email: string;
  papel: Papel;
}

/** "conta" abre para qualquer pessoa que entrou. */
export type Area = 'conta' | 'musica' | 'admin';

/** O admin abre tudo, inclusive a Música. */
export function podeAbrir(area: Area, pessoa: Pessoa | null): boolean {
  if (pessoa === null) return false;
  if (area === 'conta' || pessoa.papel === 'eevadm') return true;
  return area === 'musica' && pessoa.papel === 'eev02';
}

/** Nome do acesso na tela. Os códigos do banco nunca aparecem. */
export function nomeDoPapel(papel: Papel): string {
  if (papel === 'eevadm') return 'Admin';
  return papel === 'eev02' ? 'Músico' : 'Membro';
}
