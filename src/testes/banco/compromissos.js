import { lerBanco, mudarBanco, sessao } from './bancoLocal';
import { completar, ehDosMembros, ehPublico } from '../../utils/compromissos';

/** Só o que a visão agenda_publica do banco mostra. */
export async function lerAgendaPublica() {
  const banco = lerBanco();
  return banco.compromissos
    .map((compromisso) => completar(compromisso, banco))
    .filter(sessao.veInternos ? ehDosMembros : ehPublico)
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

export async function lerQuaisExigemPreparo() {
  return lerBanco()
    .compromissos.filter((compromisso) => compromisso.exige_preparo)
    .map(({ id }) => id);
}

export async function lerCompromissos() {
  const banco = lerBanco();
  return banco.compromissos.map((compromisso) => completar(compromisso, banco));
}

export async function lerOpcoesDoCadastro() {
  const { tags, enderecos } = lerBanco();
  return { tags, enderecos };
}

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
