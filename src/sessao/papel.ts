import type { Database } from '../banco/tipos';

/** Vazio é usuário comum. Só muda direto no banco. */
export type Papel = Database['public']['Enums']['papel_de_usuario'] | null;

export interface Pessoa {
  nome: string;
  papel: Papel;
}

export type Area = 'musica' | 'admin';

/** O admin abre tudo, inclusive a Música. */
export function podeAbrir(area: Area, pessoa: Pessoa | null): boolean {
  if (pessoa?.papel === 'eevadm') return true;
  return area === 'musica' && pessoa?.papel === 'eev02';
}
