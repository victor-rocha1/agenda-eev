// @vitest-environment node
import { globSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** O Tailwind ignora em silêncio uma cor que não existe, e o texto fica sem fundo. */
it('toda cor de tag usada nas telas existe no index.css', () => {
  const css = readFileSync('src/index.css', 'utf8');
  const usadas = globSync('src/**/*.jsx').flatMap(
    (arquivo) => readFileSync(arquivo, 'utf8').match(/(?<=-)tag-[a-z]+-(?:fundo|texto)/g) ?? [],
  );
  expect(usadas.length).toBeGreaterThan(0);
  expect(usadas.filter((cor) => !css.includes(`--color-${cor}:`))).toEqual([]);
});
