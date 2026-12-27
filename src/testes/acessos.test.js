import { describe, expect, it } from 'vitest';
import { acessoDe } from './banco/acessos';
import { filtrarPessoas, marcar, temPermissao } from '../utils/acessos';

const pessoas = [
  { id: 'joao', nome: 'João', email: 'joao@exemplo.com', papeis: [] },
  { id: 'ana', nome: 'Ana', email: 'ana@exemplo.com', papeis: ['eev02'] },
  { id: 'bia', nome: 'Bia', email: 'bia@exemplo.com', papeis: ['eev02', 'eevadm'] },
];
const nomes = (filtros) =>
  filtrarPessoas(pessoas, { busca: '', papel: 'todos', ...filtros }).map(({ nome }) => nome);

describe('filtrarPessoas', () => {
  it('acha pelo nome sem acento e pelo e-mail', () => {
    expect(nomes({ busca: ' JOAO ' })).toEqual(['João']);
    expect(nomes({ busca: 'ana@' })).toEqual(['Ana']);
    expect(nomes({ busca: 'zeca' })).toEqual([]);
  });

  it('quem não tem papel é Membro, e quem tem dois aparece nos dois', () => {
    expect(nomes({ papel: 'membro' })).toEqual(['João']);
    expect(nomes({ papel: 'eev02' })).toEqual(['Ana', 'Bia']);
    expect(nomes({ papel: 'eevadm' })).toEqual(['Bia']);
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

describe('acessoDe', () => {
  const permissoes = [
    { papel: 'membro', funcionalidade: 'mudar_textos' },
    { papel: 'eev02', funcionalidade: 'ver_musica' },
    { papel: 'eevadm', funcionalidade: 'gerenciar_acessos' },
  ];
  const [joao, ana, bia] = pessoas.map((pessoa) => acessoDe(pessoa, permissoes));

  it('sem papel é Membro, e o que Membro pode vale para todos', () => {
    expect(joao).toMatchObject({ acessos: ['Membro'], permissoes: ['mudar_textos'] });
    expect(ana).toMatchObject({ acessos: ['Músico'], permissoes: ['ver_musica', 'mudar_textos'] });
  });

  it('com dois papéis, soma o que os dois podem', () => {
    expect(bia.acessos).toEqual(['Músico', 'Liderança']);
    expect(bia.permissoes).toEqual(['ver_musica', 'mudar_textos', 'gerenciar_acessos']);
  });
});
