import { describe, expect, it } from 'vitest';
import { TAGS } from '../../supabase/dados/cadastrosIniciais';
import { rascunhoVazio } from '../utils/formulario';
import {
  compromissosParaCriar,
  datasDaRepeticao,
  explicarRepeticao,
  nomeDaRepeticao,
  podeCriarIntercessao,
  SEM_REPETICAO,
  validarRepeticao,
} from '../utils/repeticao';

const tagDe = (codigo) => TAGS.find((tag) => tag.codigo === codigo);
const louvor = {
  ...rascunhoVazio(tagDe('noite_louvor'), '2027-01-23'),
  ...SEM_REPETICAO,
  titulo: 'Noite de Louvor',
  hora_inicio: '19:30',
};
const todoMes = { ...louvor, repetir: true, ate: '2027-12-31', com_intercessao: false };

describe('datas da repetição', () => {
  it('repete no mesmo sábado do mês até o fim, sem passar dele', () => {
    expect(datasDaRepeticao('2027-01-23', '2027-04-24')).toEqual([
      '2027-01-23',
      '2027-02-27',
      '2027-03-27',
      '2027-04-24',
    ]);
    expect(datasDaRepeticao('2027-01-23', '2027-04-23')).toHaveLength(3);
  });

  it('atravessa o ano', () => {
    expect(datasDaRepeticao('2027-11-14', '2028-01-31')).toEqual([
      '2027-11-14',
      '2027-12-12',
      '2028-01-09',
    ]);
  });

  it('o quinto vira o último, porque nem todo mês tem cinco', () => {
    expect(datasDaRepeticao('2027-01-30', '2027-05-31')).toEqual([
      '2027-01-30',
      '2027-02-27',
      '2027-03-27',
      '2027-04-24',
      '2027-05-29',
    ]);
  });

  it('diz a regra em português', () => {
    expect(nomeDaRepeticao('2027-01-23')).toBe('Todo mês, no 4º sábado');
    expect(nomeDaRepeticao('2027-01-10')).toBe('Todo mês, no 2º domingo');
    expect(nomeDaRepeticao('2027-01-01')).toBe('Todo mês, na 1ª sexta-feira');
    expect(nomeDaRepeticao('2027-01-29')).toBe('Todo mês, na última sexta-feira');
    expect(nomeDaRepeticao('2027-01-31')).toBe('Todo mês, no último domingo');
    expect(nomeDaRepeticao('')).toBe('Todo mês');
  });
});

describe('validar', () => {
  it('sem repetir não pede nada', () => {
    expect(validarRepeticao(louvor)).toEqual({});
  });

  it('pede até quando, depois da primeira data e no máximo 24 de uma vez', () => {
    expect(validarRepeticao({ ...todoMes, ate: '' }).ate).toBe('Preencha até quando.');
    expect(validarRepeticao({ ...todoMes, ate: '2027-01-23' }).ate).toBe(
      'Escolha uma data em que ele aconteça de novo.',
    );
    expect(validarRepeticao({ ...todoMes, ate: '2028-12-31' })).toEqual({});
    expect(validarRepeticao({ ...todoMes, ate: '2029-01-31' }).ate).toBe(
      'São no máximo 24 de uma vez. Escolha uma data mais próxima.',
    );
    expect(validarRepeticao({ ...todoMes, ate: '9999-12-31' }).ate).toContain('24');
  });

  it('sem a data, quem avisa é o campo da data', () => {
    expect(validarRepeticao({ ...todoMes, data: '' })).toEqual({});
  });
});

describe('o que vai ser criado', () => {
  it('sem repetir, é um compromisso só, sem os campos da repetição', () => {
    const [unico, ...outros] = compromissosParaCriar({ ...louvor, com_intercessao: false }, TAGS);
    expect(outros).toEqual([]);
    expect(unico).toEqual({
      titulo: 'Noite de Louvor',
      tipo: 'noite_louvor',
      quem_ve: null,
      data: '2027-01-23',
      hora_inicio: '19:30',
      hora_fim: null,
      local: null,
      descricao: null,
      exige_preparo: false,
    });
  });

  it('a Intercessão fica na sexta antes de cada Noite de Louvor', () => {
    const lista = compromissosParaCriar(
      { ...todoMes, ate: '2027-02-28', local: 'Igreja', com_intercessao: true },
      TAGS,
    );
    expect(lista.map(({ tipo, data }) => `${tipo} ${data}`)).toEqual([
      'intercessao 2027-01-22',
      'noite_louvor 2027-01-23',
      'intercessao 2027-02-26',
      'noite_louvor 2027-02-27',
    ]);
    expect(lista[0]).toEqual({
      titulo: 'Intercessão',
      tipo: 'intercessao',
      quem_ve: 'membros',
      data: '2027-01-22',
      hora_inicio: '19:30',
      hora_fim: '22:00',
      local: null,
      descricao: null,
      exige_preparo: false,
    });
  });

  it('se a noite for em uma sexta, a Intercessão fica na sexta anterior', () => {
    const [intercessao] = compromissosParaCriar({ ...louvor, data: '2027-01-29' }, TAGS);
    expect(intercessao.data).toBe('2027-01-22');
  });

  it('só a Noite de Louvor cria Intercessão, e só se a tag não estiver arquivada', () => {
    expect(podeCriarIntercessao('noite_louvor', TAGS)).toBe(true);
    expect(podeCriarIntercessao('missa', TAGS)).toBe(false);
    const semIntercessao = TAGS.map((tag) => ({ ...tag, arquivada: tag.codigo === 'intercessao' }));
    expect(podeCriarIntercessao('noite_louvor', semIntercessao)).toBe(false);
    expect(compromissosParaCriar(louvor, semIntercessao)).toHaveLength(1);
    expect(compromissosParaCriar({ ...louvor, tipo: 'missa' }, TAGS)).toHaveLength(1);
  });

  it('explica quantos são e quando', () => {
    expect(explicarRepeticao(todoMes)).toBe(
      'Vai criar 12 compromissos: 23/01, 27/02, 27/03 e mais 9.',
    );
    expect(explicarRepeticao({ ...todoMes, ate: '2027-03-31' })).toBe(
      'Vai criar 3 compromissos: 23/01, 27/02 e 27/03.',
    );
    expect(explicarRepeticao({ ...todoMes, ate: '' })).toBe('');
    expect(explicarRepeticao(louvor)).toBe('');
  });
});
