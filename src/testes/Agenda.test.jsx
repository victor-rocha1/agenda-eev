import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lerBanco } from './banco/bancoLocal';
import { lerAgendaPublica } from '../data/compromissos';
import { compromissosDeExemplo } from './exemplos';
import { abrir, endereco } from './abrir';
import { completar, ehPublico } from '../utils/compromissos';

vi.mock('../data/compromissos', async () => ({
  ...(await import('./banco/compromissos')),
  lerAgendaPublica: vi.fn(),
}));
const ler = vi.mocked(lerAgendaPublica);
const comTags = (compromissos) => compromissos.map((c) => completar(c, lerBanco()));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2025-12-26T15:00:00-03:00') });
  ler.mockImplementation(async () => comTags(compromissosDeExemplo()).filter(ehPublico));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('o topo diz quando o horário e o local do próximo ainda não foram definidos', async () => {
  const [missa] = comTags(compromissosDeExemplo());
  const ramos = { ...missa, id: 'ramos', data: '2025-12-28', local: null };
  ler.mockResolvedValue([{ ...ramos, hora_inicio: null, hora_fim: null }]);
  abrir('/');
  expect(
    await screen.findByText('Próximo compromisso: domingo, 28/12, horário e local a confirmar'),
  ).toBeTruthy();
});

describe('lista', () => {
  it('mostra os futuros por mês e deixa de fora o que já passou', async () => {
    abrir('/');
    await screen.findByText('Reunião do Grupo');
    const main = screen.getByRole('main').textContent;
    const ordem = ['Dezembro', 'Missa da Juventude', 'Janeiro', 'Noite de Louvor', 'Missão na'];
    const posicoes = ordem.map((texto) => main.indexOf(texto));
    expect(posicoes).not.toContain(-1);
    expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));
    expect(screen.queryByText('Missa de Domingo')).toBeNull();
  });

  it('avisa quando não há nada marcado', async () => {
    ler.mockResolvedValue([]);
    abrir('/');
    expect(await screen.findByText('Nenhum compromisso marcado')).toBeTruthy();
  });

  it('permite tentar de novo quando a leitura falha', async () => {
    ler.mockRejectedValueOnce(new Error('sem internet'));
    const { usuario } = abrir('/');
    await usuario.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Reunião do Grupo')).toBeTruthy();
  });

  it('tira o compromisso da lista quando ele termina, com a página aberta', async () => {
    abrir('/');
    await screen.findByText('Reunião do Grupo');
    vi.setSystemTime(new Date('2025-12-27T21:00:00-03:00'));
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(screen.queryByText('Reunião do Grupo')).toBeNull();
  });
});

describe('calendário', () => {
  it('troca o mês e mostra os compromissos do dia tocado, inclusive os que passaram', async () => {
    const { usuario } = abrir('/');
    await screen.findByText('Reunião do Grupo');
    await usuario.click(screen.getByRole('button', { name: 'Calendário' }));
    expect(screen.getByRole('heading', { name: 'Sábado, 27/12' })).toBeTruthy();

    await usuario.click(screen.getByRole('button', { name: /14\/12.*Missa de Domingo/ }));
    expect(screen.getByRole('heading', { name: 'Domingo, 14/12' })).toBeTruthy();
    // O título no dia e o cartão embaixo levam ao mesmo lugar.
    expect(screen.getAllByRole('link', { name: /Missa de Domingo/ })).toHaveLength(2);

    await usuario.click(screen.getByRole('button', { name: 'Próximo mês' }));
    expect(screen.getByRole('heading', { name: /janeiro/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Vigília Jovem, cancelado/ })).toBeTruthy();
  });
});

describe('compromisso dentro do calendário', () => {
  it('abre os detalhes sem trocar o dia escolhido, e só para leitura', async () => {
    const { usuario } = abrir('/');
    await screen.findByText('Reunião do Grupo');
    await usuario.click(screen.getByRole('button', { name: 'Calendário' }));
    await usuario.click(screen.getByRole('link', { name: 'Missa da Juventude' }));

    const janela = screen.getByRole('dialog', { name: 'Missa da Juventude' });
    const botoes = within(janela).getAllByRole('button');
    expect(botoes.map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual([
      'Fechar',
      'Copiar este compromisso',
    ]);
    expect(within(janela).queryByRole('textbox')).toBeNull();

    await usuario.click(within(janela).getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('heading', { name: 'Sábado, 27/12' })).toBeTruthy();
  });
});

describe('detalhe', () => {
  it('abre com link próprio e volta para a agenda ao fechar', async () => {
    const { usuario } = abrir('/');
    await usuario.click(await screen.findByRole('link', { name: /Missa da Juventude/ }));
    expect(endereco()).toBe('/compromisso/missa-da-juventude');
    expect(within(screen.getByRole('dialog')).getByText('Descrição')).toBeTruthy();
    await usuario.click(screen.getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(endereco()).toBe('/'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('abre direto pelo link e não mostra campo vazio', async () => {
    const { usuario } = abrir('/compromisso/reuniao-do-grupo');
    const janela = await screen.findByRole('dialog', { name: 'Reunião do Grupo' });
    expect(within(janela).queryByText('Descrição')).toBeNull();
    await usuario.click(screen.getByRole('button', { name: 'Fechar' }));
    // A janela termina de sair de cena antes de o endereço mudar.
    await waitFor(() => expect(endereco()).toBe('/'));
  });

  it('mostra o motivo do cancelamento', async () => {
    abrir('/compromisso/vigilia-jovem');
    const janela = await screen.findByRole('dialog');
    expect(janela.textContent).toContain('[CANCELADO]');
    expect(janela.textContent).toContain('A capela estará em reforma nesse dia.');
  });

  it('avisa quando o compromisso não existe e leva à agenda', async () => {
    const { usuario } = abrir('/compromisso/nao-existe');
    await screen.findByRole('heading', { name: 'compromisso não encontrado' });
    await usuario.click(screen.getByRole('link', { name: 'Ver a agenda' }));
    expect(await screen.findByText('Reunião do Grupo')).toBeTruthy();
  });
});

describe('copiar para o WhatsApp', () => {
  const abrirResumo = async () => {
    const tela = abrir('/');
    const botao = screen.getByRole('button', { name: /Copiar resumo/ });
    await waitFor(() => expect(botao).toHaveProperty('disabled', false));
    await tela.usuario.click(botao);
    return tela;
  };
  const previa = () => screen.getByRole('region', { name: 'Prévia do texto' });

  it('copia exatamente a prévia, que muda com o período', async () => {
    const { usuario } = await abrirResumo();
    expect(screen.getByRole('button', { name: '7 dias', pressed: true })).toBeTruthy();
    expect(previa().textContent).not.toContain('Vigília Jovem');
    await usuario.click(screen.getByRole('button', { name: '30 dias' }));
    expect(previa().textContent).toContain('❌ *[CANCELADO]* ~Vigília Jovem~');

    await usuario.click(screen.getByRole('button', { name: 'Copiar texto' }));
    expect(await navigator.clipboard.readText()).toBe(previa().textContent);
    expect(screen.getByRole('button', { name: 'Texto copiado' })).toBeTruthy();
    expect(screen.getByText('Texto copiado. Agora é só colar no grupo.')).toBeTruthy();
  });

  it('desliga o botão e explica quando não há nada no período', async () => {
    ler.mockResolvedValue([]);
    await abrirResumo();
    expect(screen.getByRole('button', { name: 'Copiar texto' })).toHaveProperty('disabled', true);
    expect(screen.getByText('Nenhum compromisso neste período.')).toBeTruthy();
  });

  it('deixa o texto selecionado quando o navegador bloqueia a cópia', async () => {
    const { usuario } = abrir('/compromisso/vigilia-jovem');
    const botao = await screen.findByRole('button', { name: 'Copiar este compromisso' });
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('bloqueado'));
    document.execCommand = vi.fn(() => false);
    await usuario.click(botao);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(previa().textContent).toMatch(/^❌ \*\[CANCELADO\]/);
    expect(window.getSelection()?.toString()).toBe(previa().textContent);
  });
});
