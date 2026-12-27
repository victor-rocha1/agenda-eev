import { lerBanco, mudarBanco } from '../../banco/local';
import { MUSICOS_DE_EXEMPLO } from '../../banco/exemplos';
import type { Compromisso } from '../../compromissos/compromisso';
import { ehDaMusica, temRepertorio } from '../../compromissos/visibilidade';
import { lerPerfil, PERFIS } from '../../sessao/perfis-de-teste';
import type { DadosDaMusica, MusicaSalva } from '../repertorio';

/** Os compromissos que envolvem a equipe de música. */
export async function lerCompromissosDaMusica(): Promise<Compromisso[]> {
  return lerBanco().compromissos.filter(ehDaMusica);
}

export interface Musico {
  id: string;
  nome: string;
}

export interface MusicaDoCompromisso {
  compromisso: Compromisso;
  /** Vazia quando ninguém salvou ainda. */
  salva: MusicaSalva | null;
  /** Quem pode ser sugerido na escala. */
  musicos: Musico[];
}

/** Devolve null quando o compromisso não existe ou não tem escala e repertório. */
export async function lerMusica(id: string): Promise<MusicaDoCompromisso | null> {
  const { compromissos, musica } = lerBanco();
  const compromisso = compromissos.find((c) => c.id === id && temRepertorio(c.tipo));
  if (!compromisso) return null;
  return { compromisso, salva: musica[id] ?? null, musicos: MUSICOS_DE_EXEMPLO };
}

export interface Conflito {
  versao: number;
  salvo_por: string | null;
  salvo_em: string | null;
}
export type RespostaAoSalvar = { salvo: true; versao: number } | ({ salvo: false } & Conflito);

/**
 * Grava tudo de uma vez. "versao" é a que a pessoa abriu, ou 0 se não havia nada. Se outra pessoa
 * salvou no meio do caminho, nada muda e a resposta diz quem foi. Imita a função salvar_musica.
 */
export async function salvarMusica(
  id: string,
  versao: number,
  dados: DadosDaMusica,
): Promise<RespostaAoSalvar> {
  return mudarBanco(({ musica }) => {
    const atual = musica[id];
    if (atual && atual.versao !== versao) {
      const { salvo_por, salvo_em } = atual;
      return { salvo: false, versao: atual.versao, salvo_por, salvo_em };
    }
    const nova = versao + 1;
    musica[id] = {
      ...dados,
      versao: nova,
      salvo_por: PERFIS[lerPerfil()]?.nome ?? null,
      salvo_em: new Date().toISOString(),
    };
    return { salvo: true, versao: nova };
  });
}
