import { lerBanco, mudarBanco } from './bancoLocal';
import { ehPublico } from '../utils/compromissos';

/** O compromisso com a tag inteira e com o endereço do lugar, se ele estiver salvo. */
export function completar(compromisso, { tags, enderecos }) {
  return {
    ...compromisso,
    tag: tags.find(({ codigo }) => codigo === compromisso.tipo),
    endereco: enderecos.find(({ nome }) => nome === compromisso.local)?.endereco ?? null,
  };
}

/**
 * Lê a agenda pública. No Supabase, lê a visão agenda_publica, e nunca a tabela compromissos, para
 * que nem a liderança copie algo que não é público.
 */
export async function lerAgendaPublica() {
  const banco = lerBanco();
  return banco.compromissos
    .map((compromisso) => completar(compromisso, banco))
    .filter(ehPublico)
    .map(({ id, titulo, tipo, tag, data, hora_inicio, hora_fim, local, endereco, ...resto }) => ({
      id,
      titulo,
      tipo,
      tag: { nome: tag.nome, cor: tag.cor },
      data,
      hora_inicio,
      hora_fim,
      local,
      endereco,
      descricao: resto.descricao,
      status: resto.status,
      motivo_cancelamento: resto.motivo_cancelamento,
    }));
}

/** Quais exigem preparo. Só a equipe pode perguntar. */
export async function lerQuaisExigemPreparo() {
  return lerBanco()
    .compromissos.filter((compromisso) => compromisso.exige_preparo)
    .map(({ id }) => id);
}

/** Todos os compromissos, de todas as tags. No Supabase, só a liderança recebe tudo. */
export async function lerCompromissos() {
  const banco = lerBanco();
  return banco.compromissos.map((compromisso) => completar(compromisso, banco));
}

/** O que aparece para escolher no cadastro de um compromisso. */
export async function lerOpcoesDoCadastro() {
  const { tags, enderecos } = lerBanco();
  return { tags, enderecos };
}

/** Grava a lista inteira de uma vez, ou nada. */
export async function criarCompromissos(lista) {
  mudarBanco((banco) =>
    banco.compromissos.push(
      ...lista.map((dados) => ({
        id: crypto.randomUUID(),
        status: 'ativo',
        motivo_cancelamento: null,
        ...conferirQuemVe(dados, banco),
      })),
    ),
  );
}

export async function alterarCompromisso(id, dados) {
  mudarCompromisso(id, conferirQuemVe(dados, lerBanco()));
}

/** Como no banco: quando a tag decide quem vê, a escolha do compromisso fica vazia. */
function conferirQuemVe(dados, { tags }) {
  const tag = tags.find(({ codigo }) => codigo === dados.tipo);
  return tag.quem_ve ? { ...dados, quem_ve: null } : dados;
}

export async function cancelarCompromisso(id, motivo) {
  mudarCompromisso(id, { status: 'cancelado', motivo_cancelamento: motivo });
}

export async function reativarCompromisso(id) {
  mudarCompromisso(id, { status: 'ativo', motivo_cancelamento: null });
}

/** Leva junto a escala e o repertório. */
export async function excluirCompromisso(id) {
  mudarBanco((banco) => {
    banco.compromissos = banco.compromissos.filter((compromisso) => compromisso.id !== id);
    banco.musica = Object.fromEntries(
      Object.entries(banco.musica).filter(([compromisso]) => compromisso !== id),
    );
  });
}

function mudarCompromisso(id, dados) {
  mudarBanco(({ compromissos }) => {
    const alvo = compromissos.find((compromisso) => compromisso.id === id);
    if (!alvo) throw new Error('Compromisso não encontrado.');
    Object.assign(alvo, dados);
  });
}
