import type { Database } from '../banco/tipos';

export type Modelo = Database['public']['Enums']['modelo_de_repertorio'];
export interface MusicaSalva {
  versao: number;
  salvo_por: string | null;
  salvo_em: string | null;
  escala: { usuario_id: string | null; nome: string }[];
  link_cifra: string | null;
  modelo: Modelo | null;
  blocos: {
    nome: string;
    extra: boolean;
    pulado: boolean;
    musicas: { nome: string | null; link: string | null }[];
  }[];
}
