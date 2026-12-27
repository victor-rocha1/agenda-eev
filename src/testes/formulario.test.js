import { describe, expect, it } from 'vitest';
import { TAGS } from '../../supabase/dados/cadastrosIniciais';
import { filtrar, SEM_FILTRO } from '../utils/compromissos';
import {
  avisos,
  copiaDe,
  paraSalvar,
  rascunhoDe,
  rascunhoVazio,
  trocarTag,
  validar,
} from '../utils/formulario';

const tagDe = (codigo) => TAGS.find((tag) => tag.codigo === codigo);
const missa = tagDe('missa');

const vigilia = {
  id: 'vigilia',
  titulo: 'Vigília Jovem',
  tipo: 'noite_louvor',
  quem_ve: null,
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
const completo = { ...rascunhoDe(vigilia), titulo: ' Missa ', tipo: 'missa', quem_ve: 'todos' };

describe('validar', () => {
  it('pede só o que é obrigatório', () => {
    expect(validar(rascunhoVazio(missa), missa)).toEqual({
      titulo: 'Preencha o título.',
      data: 'Preencha a data.',
    });
    expect(validar({ ...completo, hora_fim: '', descricao: '' }, missa)).toEqual({});
  });

  it('não aceita fim sem início', () => {
    expect(validar({ ...completo, hora_inicio: '' }, missa)).toEqual({
      hora_inicio: 'Preencha o início ou tire o fim.',
    });
  });

  it('não aceita só espaços e exige quem vê quando a tag não decide', () => {
    const erros = validar({ ...completo, titulo: '  ', quem_ve: null }, tagDe('reuniao'));
    expect(Object.keys(erros)).toEqual(['titulo', 'quem_ve']);
    expect(validar({ ...completo, quem_ve: null }, tagDe('ensaio'))).toEqual({});
  });
});

describe('avisos', () => {
  it('avisa data passada pelo dia de Brasília', () => {
    expect(avisos({ ...completo, data: '2025-12-25' }, {}, agora).data).toBeTruthy();
    expect(avisos({ ...completo, data: '2025-12-26' }, {}, agora).data).toBeUndefined();
  });

  it('avisa que termina no dia seguinte', () => {
    expect(avisos(completo, {}, agora).hora_fim).toBe('Termina no dia seguinte.');
    expect(avisos({ ...completo, hora_fim: '23:00' }, {}, agora).hora_fim).toBeUndefined();
    expect(avisos({ ...completo, hora_fim: '' }, {}, agora).hora_fim).toBeUndefined();
  });

  it('avisa que o repertório fica escondido só quando ele existia', () => {
    expect(avisos(completo, { tag: tagDe('ensaio'), tagSalva: missa }, agora).tipo).toBeTruthy();
    expect(avisos(completo, { tag: tagDe('missao'), tagSalva: missa }, agora).tipo).toBeUndefined();
    expect(
      avisos(completo, { tag: tagDe('ensaio'), tagSalva: tagDe('reuniao') }, agora).tipo,
    ).toBeUndefined();
    expect(avisos(completo, { tag: tagDe('ensaio') }, agora).tipo).toBeUndefined();
  });
});

it('a missa nova começa só para a equipe de música', () => {
  expect(rascunhoVazio(missa)).toMatchObject({ tipo: 'missa', quem_ve: 'musica' });
  expect(trocarTag({ ...completo, tipo: 'ensaio' }, missa).quem_ve).toBe('musica');
});

it('trocar a tag recomeça a escolha de quem vê', () => {
  const reuniao = { ...completo, tipo: 'reuniao', quem_ve: 'musica' };
  expect(trocarTag(reuniao, tagDe('evento')).quem_ve).toBeNull();
  expect(trocarTag(reuniao, tagDe('reuniao')).quem_ve).toBe('musica');
});

it('salva sem espaços sobrando e com vazio no lugar do que não foi preenchido', () => {
  expect(paraSalvar({ ...completo, hora_fim: '', descricao: ' ' })).toMatchObject({
    titulo: 'Missa',
    hora_fim: null,
    descricao: null,
  });
});

it('a cópia tem os mesmos dados, sem data, sem o cancelamento e sem criar outra Intercessão', () => {
  expect(copiaDe(vigilia)).toEqual({ ...rascunhoDe(vigilia), data: '', com_intercessao: false });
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
