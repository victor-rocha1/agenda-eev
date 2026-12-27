import { completar, ehDaMusica } from '../utils/compromissos';
import { pedir, supabase } from './cliente';
import { COLUNAS, daMaisNova, lerOpcoesDoCadastro } from './compromissos';

const ESCALA = 'escala (usuario_id, nome, ordem)';
const REPERTORIO = `repertorios (versao, modelo, link_cifra,
  blocos (nome, extra, pulado, ordem, musicas (nome, link, ordem)))`;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Os compromissos que envolvem a equipe de música, cada um com a sua escala, as tags e a equipe. */
export async function lerCompromissosDaMusica() {
  const [linhas, cadastros, musicos] = await Promise.all([
    pedir(daMaisNova(supabase.from('compromissos').select(`${COLUNAS}, ${ESCALA}`))),
    lerOpcoesDoCadastro(),
    listarMusicos(),
  ]);
  return {
    tags: cadastros.tags,
    musicos,
    compromissos: linhas
      .map(({ escala, ...compromisso }) => ({
        ...completar(compromisso, cadastros),
        escala: emOrdem(escala),
      }))
      .filter(ehDaMusica),
  };
}

/** Devolve null quando o compromisso não existe ou não tem escala e repertório. */
export async function lerMusica(id) {
  // O endereço da página pode trazer qualquer texto, e o banco só aceita procurar um uuid.
  if (!UUID.test(id)) return null;
  const [linha, cadastros, musicos, modelos] = await Promise.all([
    pedir(
      supabase
        .from('compromissos')
        .select(`${COLUNAS}, ${ESCALA}, ${REPERTORIO}`)
        .eq('id', id)
        .maybeSingle(),
    ),
    lerOpcoesDoCadastro(),
    listarMusicos(),
    pedir(supabase.from('modelos').select().order('nome')),
  ]);
  if (!linha) return null;
  const { escala, repertorios: repertorio, ...dados } = linha;
  const compromisso = completar(dados, cadastros);
  if (!compromisso.tag.tem_repertorio || !ehDaMusica(compromisso)) return null;
  return { compromisso, salva: repertorio && juntar(repertorio, escala), musicos, modelos };
}

/** Escala e repertório no mesmo formato em que a tela salva. */
function juntar({ blocos, ...repertorio }, escala) {
  return {
    ...repertorio,
    escala: emOrdem(escala),
    blocos: emOrdem(blocos).map((bloco) => ({ ...bloco, musicas: emOrdem(bloco.musicas) })),
  };
}

/** Põe na ordem e tira o número, que só serve para isso. */
function emOrdem(itens) {
  return [...itens].sort((a, b) => a.ordem - b.ordem).map(({ ordem, ...item }) => item);
}

function listarMusicos() {
  return pedir(supabase.rpc('listar_musicos'));
}

/**
 * Grava tudo de uma vez. "versao" é a que a pessoa abriu, ou 0 se não havia nada. Se outra pessoa
 * salvou no meio do caminho, nada muda e a resposta diz quem foi.
 */
export function salvarMusica(id, versao, dados) {
  return pedir(
    supabase.rpc('salvar_musica', { p_compromisso: id, p_versao: versao, p_dados: dados }),
  );
}
