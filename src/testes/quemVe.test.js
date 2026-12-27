import { describe, expect, it } from 'vitest';
import { TAGS } from '../../supabase/dados/cadastrosIniciais';
import { ehDaMusica, ehDosMembros, ehPublico, explicarTag, quemVe } from '../utils/compromissos';

const tagDe = (codigo) => TAGS.find((tag) => tag.codigo === codigo);

describe('quem vê cada compromisso', () => {
  it.each([
    ['missa', 'todos', 'Todos', true],
    ['missa', 'musica', 'Música e liderança', true],
    ['missa', 'lideranca', 'Só liderança', false],
    ['noite_louvor', null, 'Todos', true],
    ['missao', null, 'Todos', true],
    ['intercessao', null, 'Membros', false],
    ['evento', null, 'Todos', false],
    ['ensaio', null, 'Música e liderança', true],
    ['reuniao', 'todos', 'Todos', false],
    ['reuniao', 'membros', 'Membros', false],
    ['missa', 'membros', 'Membros', true],
    ['reuniao', 'musica', 'Música e liderança', true],
    ['reuniao', 'lideranca', 'Só liderança', false],
  ])('%s (%s): %s', (codigo, quem_ve, quem, naMusica) => {
    const compromisso = { tag: tagDe(codigo), quem_ve };
    expect(quemVe(compromisso)).toBe(quem);
    expect(ehPublico(compromisso)).toBe(quem === 'Todos');
    expect(ehDosMembros(compromisso)).toBe(['Todos', 'Membros'].includes(quem));
    expect(ehDaMusica(compromisso)).toBe(naMusica);
  });

  it('a tag vale mais do que uma escolha antiga do compromisso', () => {
    expect(quemVe({ tag: tagDe('noite_louvor'), quem_ve: 'lideranca' })).toBe('Todos');
  });
});

it.each([
  ['missa', 'Tem escala e repertório. Escolha abaixo quem vê.'],
  ['noite_louvor', 'Aparece para todos na agenda e para a equipe de música.'],
  ['ensaio', 'Aparece para a equipe de música e a liderança.'],
  ['intercessao', 'Aparece para os membros, a equipe de música e a liderança.'],
  ['reuniao', 'Escolha abaixo quem vê.'],
  ['evento', 'Aparece para todos na agenda.'],
])('o cadastro explica a tag %s', (codigo, frase) => {
  expect(explicarTag(tagDe(codigo))).toBe(frase);
});
