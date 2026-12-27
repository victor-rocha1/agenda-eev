import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { abrir, joao, victor } from './abrir';

describe('título', () => {
  it.each([
    ['/', null, 'agenda', 'Espírito em Verdade'],
    ['/musica', victor, 'equipe de', 'Música'],
    ['/lideranca', victor, 'área da', 'Liderança'],
    ['/musica/repertorio/noite-de-louvor', victor, 'repertório', 'Noite de Louvor'],
    ['/conta', joao, 'minha', 'Conta'],
    ['/entrar', null, 'entrar na', 'Agenda'],
    ['/privacidade', null, 'sua', 'Privacidade'],
  ])('em %s usa as duas letras da agenda', async (inicio, pessoa, leve, forte) => {
    abrir(inicio, pessoa);
    const titulo = await screen.findByRole('heading', { level: 1, name: `${leve} ${forte}` });
    const [italico, cartaz] = titulo.querySelectorAll('span');
    expect(italico.textContent).toBe(leve);
    expect(italico.className).toMatch(/tipo-cartaz\S*-italico/);
    expect(cartaz.textContent).toBe(forte);
  });
});
