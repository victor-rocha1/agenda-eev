import { completar } from '../utils/compromissos';
import { pedir, supabase } from './cliente';

/*
 * O banco responde no máximo 1.000 linhas por vez. As mais novas vêm primeiro para que, daqui a
 * alguns anos, só as mais antigas fiquem de fora.
 */
export const daMaisNova = (consulta) => consulta.order('data', { ascending: false });

export const COLUNAS =
  'id, titulo, tipo, quem_ve, data, hora_inicio, hora_fim, local, descricao, exige_preparo, status, motivo_cancelamento';

/**
 * O que aparece na agenda: o que é de todos e, para quem pode ver_internos, também o que é dos
 * membros. Nunca traz as missas da escala. É o que entra no resumo para WhatsApp.
 */
export async function lerAgendaPublica() {
  const linhas = await pedir(daMaisNova(supabase.from('agenda_publica').select()));
  return linhas.map(({ nome_da_tag, cor_da_tag, ...compromisso }) => ({
    ...compromisso,
    tag: { nome: nome_da_tag, cor: cor_da_tag },
  }));
}

/** Os códigos dos que exigem preparo. Só a equipe pode perguntar. */
export async function lerQuaisExigemPreparo() {
  const linhas = await pedir(
    daMaisNova(supabase.from('compromissos').select('id').eq('exige_preparo', true)),
  );
  return linhas.map(({ id }) => id);
}

/** Todos os compromissos que a pessoa pode ver. */
export async function lerCompromissos() {
  const [compromissos, cadastros] = await Promise.all([
    pedir(daMaisNova(supabase.from('compromissos').select(COLUNAS))),
    lerOpcoesDoCadastro(),
  ]);
  return compromissos.map((compromisso) => completar(compromisso, cadastros));
}

/** As tags e os endereços que aparecem para escolher no cadastro. */
export async function lerOpcoesDoCadastro() {
  const [tags, enderecos] = await Promise.all([
    pedir(supabase.from('tags').select().order('ordem')),
    pedir(supabase.from('enderecos').select().order('nome')),
  ]);
  return { tags, enderecos };
}

/** Grava a lista inteira de uma vez, ou nada. */
export async function criarCompromissos(lista) {
  await pedir(supabase.from('compromissos').insert(lista));
}

export async function alterarCompromisso(id, dados) {
  await mudar(id, dados);
}

export async function cancelarCompromisso(id, motivo) {
  await mudar(id, { status: 'cancelado', motivo_cancelamento: motivo });
}

export async function reativarCompromisso(id) {
  await mudar(id, { status: 'ativo', motivo_cancelamento: null });
}

/** Leva junto a escala e o repertório. */
export async function excluirCompromisso(id) {
  await umaLinha(supabase.from('compromissos').delete().eq('id', id));
}

async function mudar(id, dados) {
  await umaLinha(supabase.from('compromissos').update(dados).eq('id', id));
}

/** Quando a pessoa não pode, o banco não muda nada e não reclama. Pedir a linha de volta mostra isso. */
const umaLinha = (consulta) => pedir(consulta.select('id').single());
