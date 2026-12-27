import { describe, expect, it } from 'vitest';
import { acessoDe } from './banco/acessos';
import { PAPEIS } from './banco/acessosIniciais';
import { acessosDe, filtrarPessoas, marcar, temPermissao } from '../utils/acessos';

const pessoas = [
  { id: 'joao', nome: 'João', email: 'joao@exemplo.com', papeis: ['eev01'] },
  { id: 'ana', nome: 'Ana', email: 'ana@exemplo.com', papeis: ['eev02'] },
  { id: 'bia', nome: 'Bia', email: 'bia@exemplo.com', papeis: ['eev02', 'eevadm'] },
  { id: 'rui', nome: 'Rui', email: 'rui@exemplo.com', papeis: [] },
];
const nomes = (filtros) =>
  filtrarPessoas(pessoas, { busca: '', papel: 'todos', ...filtros }).map(({ nome }) => nome);

describe('filtrarPessoas', () => {
  it('acha pelo nome sem acento e pelo e-mail', () => {
    expect(nomes({ busca: ' JOAO ' })).toEqual(['João']);
    expect(nomes({ busca: 'ana@' })).toEqual(['Ana']);
    expect(nomes({ busca: 'zeca' })).toEqual([]);
  });

  it('quem não tem papel é Visitante, e quem tem dois aparece nos dois', () => {
    expect(nomes({ papel: 'visitante' })).toEqual(['Rui']);
    expect(nomes({ papel: 'eev01' })).toEqual(['João']);
    expect(nomes({ papel: 'eev02' })).toEqual(['Ana', 'Bia']);
    expect(nomes({ papel: 'eevadm' })).toEqual(['Bia']);
  });
});

describe('marcar', () => {
  const pode = (lista, funcionalidade) => temPermissao(lista, 'eev01', funcionalidade);

  it('montar a escala liga ver a Música, e tirar ver a Música desliga montar', () => {
    const ligada = marcar([], 'eev01', 'montar_musica', true);
    expect(pode(ligada, 'montar_musica') && pode(ligada, 'ver_musica')).toBe(true);
    const desligada = marcar(ligada, 'eev01', 'ver_musica', false);
    expect(desligada).toEqual([]);
  });

  it('não repete nem mexe em outro acesso', () => {
    const inicio = [{ papel: 'eev02', funcionalidade: 'ver_musica' }];
    expect(marcar(inicio, 'eev02', 'ver_musica', true)).toEqual(inicio);
    expect(marcar(inicio, 'eev01', 'ver_musica', false)).toEqual(inicio);
  });
});

describe('acessoDe', () => {
  const permissoes = [
    { papel: 'eev01', funcionalidade: 'mudar_textos' },
    { papel: 'eev02', funcionalidade: 'ver_musica' },
    { papel: 'eevadm', funcionalidade: 'gerenciar_acessos' },
  ];
  const [joao, ana, bia, rui] = pessoas.map((pessoa) => acessoDe(pessoa, permissoes));

  it('quem só entrou não pode nada, e o que Membro pode vale só para ele', () => {
    expect(rui).toMatchObject({ acessos: [], permissoes: [] });
    expect(joao).toMatchObject({ acessos: ['Membro'], permissoes: ['mudar_textos'] });
    expect(ana).toMatchObject({ acessos: ['Músico'], permissoes: ['ver_musica'] });
  });

  it('com dois papéis, soma o que os dois podem', () => {
    expect(bia.acessos).toEqual(['Músico', 'Liderança']);
    expect(bia.permissoes).toEqual(['ver_musica', 'gerenciar_acessos']);
  });
});

it('acessosDe mostra Visitante para quem não tem papel', () => {
  const nomesDe = (pessoa) => acessosDe(pessoa, PAPEIS).map(({ nome }) => nome);
  expect(pessoas.map(nomesDe)).toEqual([
    ['Membro'],
    ['Músico'],
    ['Músico', 'Liderança'],
    ['Visitante'],
  ]);
});
