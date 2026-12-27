import { describe, expect, it } from 'vitest';
import { ehDaMusica, ehPublico, quemVe, temRepertorio } from './visibilidade';

describe('quem vê cada tipo', () => {
  it.each([
    ['missa', null, 'Todos', true, true],
    ['noite_louvor', null, 'Todos', true, true],
    ['missao', null, 'Todos', true, true],
    ['intercessao', null, 'Todos', false, false],
    ['ensaio', null, 'Música e administração', true, false],
    ['reuniao', 'todos', 'Todos', false, false],
    ['reuniao', 'musica', 'Música e administração', true, false],
    ['reuniao', 'administracao', 'Só administração', false, false],
  ] as const)('%s (%s): %s', (tipo, participantes, quem, naMusica, comRepertorio) => {
    expect(quemVe({ tipo, participantes })).toBe(quem);
    expect(ehPublico({ tipo, participantes })).toBe(quem === 'Todos');
    expect(ehDaMusica({ tipo, participantes })).toBe(naMusica);
    expect(temRepertorio(tipo)).toBe(comRepertorio);
  });
});
