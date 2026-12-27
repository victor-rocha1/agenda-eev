import { diaEMes, naSemanaDoMes, nomeDoDia, posicaoNaSemana, somarDias } from './datas';
import { mudarMes } from './compromissos';
import { paraSalvar } from './formulario';

/*
 * No cadastro novo, um compromisso pode se repetir todo mês, e a Noite de Louvor pode levar junto a
 * Intercessão. Cada data vira um compromisso comum, que se edita e se cancela sozinho.
 */

export const SEM_REPETICAO = { repetir: false, ate: '', com_intercessao: true };

const MAXIMO = 24;
const SEXTA = 5;

/** O quinto vira o último, porque nem todo mês tem cinco. */
function qualDoMes(data) {
  const qual = Math.ceil(Number(data.slice(8, 10)) / 7);
  return qual === 5 ? 'ultimo' : qual;
}

/** "Todo mês, no 4º sábado", a partir da data escolhida. */
export function nomeDaRepeticao(data) {
  if (!data) return 'Todo mês';
  const dia = nomeDoDia(data).toLowerCase();
  const feminino = dia.endsWith('feira');
  const qual = qualDoMes(data);
  if (qual === 'ultimo') return `Todo mês, ${feminino ? 'na última' : 'no último'} ${dia}`;
  return `Todo mês, ${feminino ? 'na' : 'no'} ${qual}${feminino ? 'ª' : 'º'} ${dia}`;
}

/** Para uma por mês depois do limite, porque o ano pode ser digitado errado. */
export function datasDaRepeticao(primeira, ate) {
  const datas = [primeira];
  while (datas.length <= MAXIMO) {
    const mes = mudarMes(primeira.slice(0, 7), datas.length);
    const data = naSemanaDoMes(mes, posicaoNaSemana(primeira), qualDoMes(primeira));
    if (data > ate) break;
    datas.push(data);
  }
  return datas;
}

function datasDe({ data, repetir, ate }) {
  return repetir && data && ate ? datasDaRepeticao(data, ate) : [data];
}

/** O que muda quando a pessoa liga ou desliga a repetição. Começa indo até o fim do ano. */
export function trocarRepeticao({ data }, repetir) {
  return { repetir, ate: repetir && data ? `${data.slice(0, 4)}-12-31` : '' };
}

export function validarRepeticao(rascunho) {
  if (!rascunho.repetir || !rascunho.data) return {};
  if (!rascunho.ate) return { ate: 'Preencha até quando.' };
  const quantas = datasDe(rascunho).length;
  if (quantas === 1) return { ate: 'Escolha uma data em que ele aconteça de novo.' };
  if (quantas > MAXIMO) {
    return { ate: `São no máximo ${MAXIMO} de uma vez. Escolha uma data mais próxima.` };
  }
  return {};
}

/** "Vai criar 12 compromissos: 23/01, 27/02, 27/03 e mais 9." */
export function explicarRepeticao(rascunho) {
  const datas = datasDe(rascunho).map(diaEMes);
  if (datas.length === 1 || datas.length > MAXIMO) return '';
  const primeiras = datas.slice(0, datas.length > 4 ? 3 : -1).join(', ');
  const final = datas.length > 4 ? `mais ${datas.length - 3}` : datas.at(-1);
  return `Vai criar ${datas.length} compromissos: ${primeiras} e ${final}.`;
}

/** Regra do ministério: toda Noite de Louvor tem uma Intercessão na sexta-feira anterior. */
export function podeCriarIntercessao(tipo, tags) {
  return (
    tipo === 'noite_louvor' &&
    tags.some(({ codigo, arquivada }) => codigo === 'intercessao' && !arquivada)
  );
}

export function intercessaoAntesDe(data) {
  const dias = (posicaoNaSemana(data) - SEXTA + 7) % 7 || 7;
  return {
    titulo: 'Intercessão',
    tipo: 'intercessao',
    quem_ve: 'membros',
    data: somarDias(data, -dias),
    hora_inicio: '19:30',
    hora_fim: '22:00',
    local: null,
    descricao: null,
    exige_preparo: false,
  };
}

/** A lista que o banco grava de uma vez, em ordem de data. */
export function compromissosParaCriar(rascunho, tags) {
  const { repetir, ate, com_intercessao, ...compromisso } = rascunho;
  const comIntercessao = com_intercessao && podeCriarIntercessao(compromisso.tipo, tags);
  return datasDe({ ...compromisso, repetir, ate }).flatMap((data) => {
    const novo = { ...paraSalvar(compromisso), data };
    return comIntercessao ? [intercessaoAntesDe(data), novo] : [novo];
  });
}
