import { lerBanco, mudarBanco } from './bancoLocal';
import { completar } from './compromissos';
import { lerPessoa } from './pessoaDeTeste';
import { pessoaPode } from '../utils/acessos';
import { ehDaMusica } from '../utils/compromissos';

/** Os compromissos que envolvem a equipe de música, cada um com a sua escala, as tags e a equipe. */
export async function lerCompromissosDaMusica() {
  const banco = lerBanco();
  return {
    tags: banco.tags,
    musicos: listarMusicos(banco),
    compromissos: banco.compromissos
      .map((compromisso) => completar(compromisso, banco))
      .filter(ehDaMusica)
      .map((compromisso) => ({
        ...compromisso,
        escala: (compromisso.tag.tem_repertorio && banco.musica[compromisso.id]?.escala) || [],
      })),
  };
}

/** Quem pode ver a Música. */
function listarMusicos({ pessoas, permissoes }) {
  return pessoas
    .filter((pessoa) => pessoaPode(pessoa, permissoes, 'ver_musica'))
    .map(({ id, nome }) => ({ id, nome }));
}

/** Devolve null quando o compromisso não existe ou não tem escala e repertório. */
export async function lerMusica(id) {
  const banco = lerBanco();
  const encontrado = banco.compromissos.find((compromisso) => compromisso.id === id);
  const compromisso = encontrado && completar(encontrado, banco);
  if (!compromisso?.tag.tem_repertorio || !ehDaMusica(compromisso)) return null;
  return {
    compromisso,
    salva: banco.musica[id] ?? null,
    musicos: listarMusicos(banco),
    modelos: banco.modelos,
  };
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
