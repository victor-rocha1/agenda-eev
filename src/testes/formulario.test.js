import { describe, expect, it } from 'vitest';
import { filtrar, SEM_FILTRO } from '../utils/compromissos';
import {
  avisos,
  copiaDe,
  paraSalvar,
  rascunhoDe,
  rascunhoVazio,
  trocarTipo,
  validar,
} from '../utils/formulario';

const vigilia = {
  id: 'vigilia',
  titulo: 'Vigília Jovem',
  tipo: 'noite_louvor',
  participantes: null,
  data: '2026-01-09',
  hora_inicio: '22:00:00',
  hora_fim: '02:00:00',
  local: 'Capela',
  descricao: null,
  exige_preparo: true,
  status: 'cancelado',
  motivo_cancelamento: 'Chuva',
};
const agora = new Date('2025-12-26T23:30:00-03:00');
const completo = { ...rascunhoDe(vigilia), titulo: ' Missa ', tipo: 'missa' };

describe('validar', () => {
  it('pede só o que é obrigatório', () => {
    expect(validar(rascunhoVazio())).toEqual({
      titulo: 'Preencha o título.',
      data: 'Preencha a data.',
    });
    expect(validar({ ...completo, hora_fim: '', descricao: '' })).toEqual({});
  });

  it('não aceita fim sem início', () => {
    expect(validar({ ...completo, hora_inicio: '' })).toEqual({
      hora_inicio: 'Preencha o início ou tire o fim.',
    });
  });

  it('não aceita só espaços e exige quem participa da reunião', () => {
    const erros = validar({ ...completo, titulo: '  ', tipo: 'reuniao', participantes: null });
    expect(Object.keys(erros)).toEqual(['titulo', 'participantes']);
  });
});

describe('avisos', () => {
  it('avisa data passada pelo dia de Brasília', () => {
    expect(avisos({ ...completo, data: '2025-12-25' }, null, agora).data).toBeTruthy();
    expect(avisos({ ...completo, data: '2025-12-26' }, null, agora).data).toBeUndefined();
  });

  it('avisa que termina no dia seguinte', () => {
    expect(avisos(completo, null, agora).hora_fim).toBe('Termina no dia seguinte.');
    expect(avisos({ ...completo, hora_fim: '23:00' }, null, agora).hora_fim).toBeUndefined();
    expect(avisos({ ...completo, hora_fim: '' }, null, agora).hora_fim).toBeUndefined();
  });

  it('avisa que o repertório fica escondido só quando ele existia', () => {
    expect(avisos({ ...completo, tipo: 'ensaio' }, 'missa', agora).tipo).toBeTruthy();
    expect(avisos({ ...completo, tipo: 'missao' }, 'missa', agora).tipo).toBeUndefined();
    expect(avisos({ ...completo, tipo: 'ensaio' }, 'reuniao', agora).tipo).toBeUndefined();
    expect(avisos({ ...completo, tipo: 'ensaio' }, null, agora).tipo).toBeUndefined();
  });
});

it('a missa nova começa só para a equipe de música', () => {
  expect(rascunhoVazio()).toMatchObject({ tipo: 'missa', participantes: 'musica' });
  expect(trocarTipo({ ...completo, tipo: 'ensaio' }, 'missa').participantes).toBe('musica');
});

it('trocar o tipo limpa quem participa', () => {
  const reuniao = { ...completo, tipo: 'reuniao', participantes: 'musica' };
  expect(trocarTipo(reuniao, 'evento').participantes).toBeNull();
  expect(trocarTipo(reuniao, 'reuniao').participantes).toBe('musica');
});

it('salva sem espaços sobrando e com vazio no lugar do que não foi preenchido', () => {
  expect(paraSalvar({ ...completo, hora_fim: '', descricao: ' ' })).toMatchObject({
    titulo: 'Missa',
    hora_fim: null,
    descricao: null,
  });
});

it('a cópia tem os mesmos dados, sem data e sem o cancelamento', () => {
  expect(copiaDe(vigilia)).toEqual({ ...rascunhoDe(vigilia), data: '' });
  expect(copiaDe(vigilia)).not.toHaveProperty('status');
});

it('os filtros valem juntos', () => {
  const lista = [
    vigilia,
    { ...vigilia, id: 'b', status: 'ativo' },
    { ...vigilia, id: 'c', exige_preparo: false },
    { ...vigilia, id: 'd', tipo: 'missa' },
  ];
  const ids = (filtros) => filtrar(lista, { ...SEM_FILTRO, ...filtros }).map(({ id }) => id);
  expect(ids({})).toHaveLength(4);
  expect(ids({ tipo: 'noite_louvor', status: 'cancelado', soComPreparo: true })).toEqual([
    'vigilia',
  ]);
});

describe('horário e local a confirmar', () => {
  it('guarda vazio o que não foi preenchido e abre de novo sem erro', () => {
    const salvo = paraSalvar({ ...completo, hora_inicio: '', hora_fim: '', local: '  ' });
    expect(salvo).toMatchObject({ hora_inicio: null, hora_fim: null, local: null });
    expect(rascunhoDe(salvo)).toMatchObject({ hora_inicio: '', hora_fim: '', local: '' });
  });
});
