// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('a prévia do link tem título, frase e uma imagem que existe', () => {
  const pagina = readFileSync('index.html', 'utf8');
  const ler = (nome) => pagina.match(new RegExp(`"og:${nome}"\\s+content="([^"]+)"`))?.[1];
  expect(ler('title')).toBe('Agenda do Ministério Em Espírito e em Verdade');
  expect(ler('description')).toBeTruthy();
  const { protocol, pathname } = new URL(ler('image'));
  expect(protocol).toBe('https:');
  expect(existsSync(`public${pathname}`)).toBe(true);
});
