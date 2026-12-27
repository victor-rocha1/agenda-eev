import { describe, expect, it } from 'vitest';
import { filtrarPessoas, marcar, temPermissao } from '../utils/acessos';

const pessoas = [
  { id: 'joao', nome: 'João', email: 'joao@exemplo.com', papel: null },
  { id: 'ana', nome: 'Ana', email: 'ana@exemplo.com', papel: 'eev02' },
];
const nomes = (filtros) =>
  filtrarPessoas(pessoas, { busca: '', papel: 'todos', ...filtros }).map(({ nome }) => nome);

describe('filtrarPessoas', () => {
  it('acha pelo nome sem acento e pelo e-mail', () => {
    expect(nomes({ busca: ' JOAO ' })).toEqual(['João']);
    expect(nomes({ busca: 'ana@' })).toEqual(['Ana']);
    expect(nomes({ busca: 'zeca' })).toEqual([]);
  });

  it('o papel vazio é Membro', () => {
    expect(nomes({ papel: 'membro' })).toEqual(['João']);
    expect(nomes({ papel: 'eev02' })).toEqual(['Ana']);
  });
});

describe('marcar', () => {
  const pode = (lista, funcionalidade) => temPermissao(lista, 'membro', funcionalidade);

  it('montar a escala liga ver a Música, e tirar ver a Música desliga montar', () => {
    const ligada = marcar([], 'membro', 'montar_musica', true);
    expect(pode(ligada, 'montar_musica') && pode(ligada, 'ver_musica')).toBe(true);
    const desligada = marcar(ligada, 'membro', 'ver_musica', false);
    expect(desligada).toEqual([]);
  });

  it('não repete nem mexe em outro acesso', () => {
    const inicio = [{ papel: 'eev02', funcionalidade: 'ver_musica' }];
    expect(marcar(inicio, 'eev02', 'ver_musica', true)).toEqual(inicio);
    expect(marcar(inicio, 'membro', 'ver_musica', false)).toEqual(inicio);
  });
});
