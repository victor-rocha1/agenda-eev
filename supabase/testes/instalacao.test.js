// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { descreverBanco } from '../../ferramentas/descrever-banco';
import { montarInstalacao } from '../../ferramentas/montar-instalacao';
import { calendarioDe2027 } from '../dados/calendario2027';
import { criarBanco, listarMigracoes } from './banco';

const ler = (nome) => readFile(new URL(`../${nome}`, import.meta.url), 'utf8');

let instalacao, banco;
beforeAll(async () => {
  instalacao = await ler('instalacao.sql');
  banco = new PGlite();
  await banco.exec(await ler('testes/supabase-simulado.sql'));
  await banco.exec(instalacao);
}, 60_000);
afterAll(() => banco.close());

it('o arquivo está em dia (se falhar, rode "npm run banco")', async () => {
  expect(instalacao.replaceAll('\r\n', '\n')).toBe(await montarInstalacao());
});

it('monta o mesmo banco que as migrações', async () => {
  const esperado = await criarBanco();
  const migracoes = await listarMigracoes();
  expect(await descreverBanco(banco, migracoes)).toBe(await descreverBanco(esperado, migracoes));
  await esperado.close();
}, 60_000);

it('traz o calendário de 2027 inteiro, e o público só vê o que é público', async () => {
  const contar = async (tabela) =>
    (await banco.query(`select count(*)::int as total from ${tabela}`)).rows[0].total;
  const todos = calendarioDe2027();
  const internos = todos.filter(
    ({ tipo, quem_ve }) => tipo === 'intercessao' || ['musica', 'membros'].includes(quem_ve),
  );
  expect(await contar('compromissos')).toBe(todos.length);
  expect(internos.length).toBeGreaterThan(0);
  expect(await contar('agenda_publica')).toBe(todos.length - internos.length);
});

it('colar de novo não muda nada', async () => {
  await expect(banco.exec(instalacao)).rejects.toThrow('já foi montado');
});
