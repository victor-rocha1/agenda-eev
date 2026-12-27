import { lerBanco, mudarBanco } from './bancoLocal';
import { MUSICOS_DE_EXEMPLO } from './exemplos';
import { lerPessoa } from './perfisDeTeste';
import { ehDaMusica, temRepertorio } from '../utils/compromissos';

/** Os compromissos que envolvem a equipe de música. */
export async function lerCompromissosDaMusica() {
  return lerBanco().compromissos.filter(ehDaMusica);
}

/** Devolve null quando o compromisso não existe ou não tem escala e repertório. */
export async function lerMusica(id) {
  const { compromissos, musica } = lerBanco();
  const compromisso = compromissos.find((c) => c.id === id && temRepertorio(c.tipo));
  if (!compromisso) return null;
  return { compromisso, salva: musica[id] ?? null, musicos: MUSICOS_DE_EXEMPLO };
}

/**
 * Grava tudo de uma vez. "versao" é a que a pessoa abriu, ou 0 se não havia nada. Se outra pessoa
 * salvou no meio do caminho, nada muda e a resposta diz quem foi. Imita a função salvar_musica.
 */
export async function salvarMusica(id, versao, dados) {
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
      salvo_por: lerPessoa()?.nome ?? null,
      salvo_em: new Date().toISOString(),
    };
    return { salvo: true, versao: nova };
  });
}
