import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lerBanco, recomecarBanco } from '../data/bancoLocal';
import * as fonte from '../data/compromissos';
import { abrir, ana, endereco, joao, victor } from './abrir';
import { usarExemplos } from './exemplos';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2025-12-26T15:00:00-03:00') });
  usarExemplos();
});
afterEach(() => {
  recomecarBanco();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const janela = (nome) => screen.findByRole('dialog', { name: nome });
const noBanco = (titulo) => lerBanco().compromissos.find((c) => c.titulo === titulo);
const cartoes = () => screen.getAllByRole('listitem').map((item) => item.textContent);

describe('acesso', () => {
  it.each([null, joao, ana])('devolve %o para a agenda', async (pessoa) => {
    for (const inicio of [
      '/lideranca',
      '/lideranca/novo',
      '/lideranca/compromisso/missa',
      '/novo',
    ]) {
      const { fechar } = abrir(inicio, pessoa);
      await screen.findAllByText('Reunião do Grupo');
      expect(endereco()).toBe('/');
      expect(screen.queryByRole('link', { name: 'Liderança' })).toBeNull();
      fechar();
    }
  });
});

describe('lista', () => {
  it('mostra todos os tipos, com status em cada item, e deixa os anteriores no fim', async () => {
    abrir('/lideranca', victor);
    await screen.findAllByText('Reunião de Coordenadores');
    const itens = cartoes();
    expect(itens[0]).toContain('Missa 27/12');
    expect(itens.at(-1)).toContain('Missa 29/11');
    expect(itens.every((item) => /Ativo|\[CANCELADO\]/.test(item))).toBe(true);
    const linha = screen.getByRole('row', { name: /Reunião de Coordenadores/ });
    expect(within(linha).getByText('Só liderança')).toBeTruthy();
  });

  it('filtra por tipo, status e preparo, e avisa quando não sobra nada', async () => {
    const { usuario } = abrir('/lideranca', victor);
    await screen.findAllByText('Vigília Jovem');
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Tipo' }), 'noite_louvor');
    expect(cartoes()).toHaveLength(2);
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'cancelado');
    expect(cartoes()).toHaveLength(1);
    await usuario.click(screen.getByLabelText('Exige preparo'));
    expect(screen.getByText('Nenhum compromisso com esses filtros')).toBeTruthy();
  });
});

describe('cadastro', () => {
  it('mostra os erros nos campos, leva ao primeiro e não salva', async () => {
    const { usuario } = abrir('/lideranca', victor);
    await usuario.click(await screen.findByRole('button', { name: 'Novo compromisso' }));
    await janela('Novo compromisso');
    await usuario.click(screen.getByRole('button', { name: 'Salvar compromisso' }));
    expect(screen.getByLabelText('Título').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(screen.getByLabelText('Título'));
    expect(screen.getByText('Preencha a data.')).toBeTruthy();
    expect(endereco()).toBe('/lideranca/novo');
  });

  it('cadastra uma reunião só depois de dizer quem vê', async () => {
    const { usuario } = abrir('/lideranca', victor);
    await usuario.click(await screen.findByRole('button', { name: 'Novo compromisso' }));
    const tela = within(await janela('Novo compromisso'));
    await usuario.type(tela.getByLabelText('Título'), 'Reunião de Planejamento');
    await usuario.click(tela.getByRole('button', { name: 'Evento' }));
    expect(tela.queryByRole('group', { name: 'Quem vê' })).toBeNull();
    await usuario.click(tela.getByRole('button', { name: 'Reunião' }));
    await usuario.type(tela.getByLabelText('Data'), '2025-12-20');
    await usuario.type(tela.getByLabelText('Início (opcional)'), '22:00');
    await usuario.type(tela.getByLabelText('Fim (opcional)'), '01:00');
    await usuario.type(tela.getByLabelText('Local (opcional)'), 'Sala');
    expect(tela.getByText('Esta data já passou.')).toBeTruthy();
    expect(tela.getByText('Termina no dia seguinte.')).toBeTruthy();
    await usuario.click(tela.getByRole('button', { name: 'Salvar compromisso' }));
    expect(tela.getByText('Escolha quem vê.')).toBeTruthy();
    await usuario.click(tela.getByRole('radio', { name: /Liderança/ }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar compromisso' }));

    await waitFor(() => expect(endereco()).toBe('/lideranca'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(noBanco('Reunião de Planejamento')).toMatchObject({
      tipo: 'reuniao',
      quem_ve: 'lideranca',
      hora_fim: '01:00',
      descricao: null,
      exige_preparo: false,
      status: 'ativo',
    });
    expect((await screen.findAllByText('Reunião de Planejamento')).length).toBeGreaterThan(0);
    expect(screen.getByText('Compromisso salvo.')).toBeTruthy();
  });

  it('a missa nova só aparece para o público quando a pessoa escolhe', async () => {
    const { usuario } = abrir('/lideranca', victor);
    for (const [titulo, todos] of [
      ['Missa da escala', false],
      ['Missa de Páscoa', true],
    ]) {
      await usuario.click(await screen.findByRole('button', { name: 'Novo compromisso' }));
      const tela = within(await janela('Novo compromisso'));
      await usuario.type(tela.getByLabelText('Título'), titulo);
      await usuario.type(tela.getByLabelText('Data'), '2026-03-29');
      expect(tela.getByRole('radio', { name: /Equipe de música/ })).toHaveProperty('checked', true);
      if (todos) await usuario.click(tela.getByRole('radio', { name: /Todos/ }));
      await usuario.click(tela.getByRole('button', { name: 'Salvar compromisso' }));
      await waitFor(() => expect(endereco()).toBe('/lideranca'));
    }
    const publicos = (await fonte.lerAgendaPublica()).map(({ titulo }) => titulo);
    expect(publicos).toContain('Missa de Páscoa');
    expect(publicos).not.toContain('Missa da escala');
  });

  it('cadastra um evento só com a data, e a agenda mostra o que falta confirmar', async () => {
    const { usuario } = abrir('/lideranca', victor);
    await usuario.click(await screen.findByRole('button', { name: 'Novo compromisso' }));
    const tela = within(await janela('Novo compromisso'));
    await usuario.type(tela.getByLabelText('Título'), 'Retiro');
    await usuario.click(tela.getByRole('button', { name: 'Evento' }));
    await usuario.type(tela.getByLabelText('Data'), '2026-02-20');
    await usuario.click(tela.getByRole('button', { name: 'Salvar compromisso' }));
    await waitFor(() => expect(endereco()).toBe('/lideranca'));
    expect(noBanco('Retiro')).toMatchObject({ tipo: 'evento', hora_inicio: null, local: null });
    const linha = await screen.findByRole('row', { name: /Retiro/ });
    expect(within(linha).getAllByText('A confirmar')).toHaveLength(2);
  });

  it('repete todo mês e cria a Intercessão junto da Noite de Louvor', async () => {
    const { usuario } = abrir('/lideranca', victor);
    await usuario.click(await screen.findByRole('button', { name: 'Novo compromisso' }));
    const tela = within(await janela('Novo compromisso'));
    expect(tela.queryByRole('switch', { name: /^Agendar a Intercessão junto/ })).toBeNull();
    await usuario.type(tela.getByLabelText('Título'), 'Louvor de 2027');
    await usuario.click(tela.getByRole('button', { name: 'Noite de Louvor' }));
    expect(tela.getByRole('switch', { name: /^Agendar a Intercessão junto/ })).toHaveProperty(
      'checked',
      true,
    );
    await usuario.type(tela.getByLabelText('Data'), '2027-10-23');
    expect(tela.queryByLabelText('Até')).toBeNull();
    await usuario.selectOptions(tela.getByLabelText('Repetir'), 'Todo mês, no 4º sábado');
    expect(tela.getByLabelText('Até')).toHaveProperty('value', '2027-12-31');
    expect(tela.getByText('Vai criar 3 compromissos: 23/10, 27/11 e 25/12.')).toBeTruthy();
    const antes = lerBanco().compromissos.length;
    await usuario.click(tela.getByRole('button', { name: 'Salvar compromissos' }));

    await waitFor(() => expect(endereco()).toBe('/lideranca'));
    expect(screen.getByText('6 compromissos salvos.')).toBeTruthy();
    const novos = lerBanco().compromissos.slice(antes);
    expect(novos.map(({ data }) => data)).toEqual([
      '2027-10-22',
      '2027-10-23',
      '2027-11-26',
      '2027-11-27',
      '2027-12-24',
      '2027-12-25',
    ]);
    expect(new Set(novos.map(({ id }) => id)).size).toBe(6);
  });

  it('a repetição não aparece na edição', async () => {
    abrir('/lideranca/compromisso/missa', victor);
    await screen.findByLabelText('Título');
    expect(screen.queryByLabelText('Repetir')).toBeNull();
  });

  it('mantém o que foi digitado quando o banco não responde', async () => {
    vi.spyOn(fonte, 'alterarCompromisso').mockRejectedValue(new Error('sem internet'));
    const { usuario } = abrir('/lideranca/compromisso/missa', victor);
    await usuario.type(await screen.findByLabelText('Título'), ' Solene');
    await usuario.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível salvar.');
    expect(screen.getByLabelText('Título')).toHaveProperty('value', 'Missa 27/12 Solene');
  });
});

describe('edição', () => {
  it('abre com os dados atuais e muda na agenda pública', async () => {
    const { usuario } = abrir('/lideranca/compromisso/noite-de-louvor', victor);
    const tela = within(await janela('Editar compromisso'));
    expect(tela.getByLabelText('Data')).toHaveProperty('value', '2026-01-03');
    expect(tela.getByLabelText('Início (opcional)')).toHaveProperty('value', '19:30');
    await usuario.clear(tela.getByLabelText('Título'));
    await usuario.type(tela.getByLabelText('Título'), 'Noite de Adoração');
    await usuario.click(tela.getByRole('button', { name: 'Ensaio' }));
    expect(tela.getByText(/ficam escondidos/)).toBeTruthy();
    await usuario.click(tela.getByRole('button', { name: 'Noite de Louvor' }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar alterações' }));
    await usuario.click(await screen.findByRole('link', { name: 'Agenda' }));
    expect(await screen.findByText('Noite de Adoração')).toBeTruthy();
    expect(lerBanco().musica['noite-de-louvor']).toBeTruthy();
  });

  it('pergunta antes de fechar ou sair com mudanças não salvas', async () => {
    const { usuario } = abrir('/lideranca/compromisso/missa', victor);
    await usuario.type(await screen.findByLabelText('Título'), ' Solene');
    await usuario.click(screen.getByRole('button', { name: 'Fechar' }));
    let pergunta = within(await janela('Sair sem salvar?'));
    await usuario.click(pergunta.getByRole('button', { name: 'Continuar editando' }));
    await waitFor(() => expect(screen.getAllByRole('dialog')).toHaveLength(1));

    await usuario.click(screen.getByRole('link', { name: 'Agenda' }));
    pergunta = within(await janela('Sair sem salvar?'));
    expect(endereco()).toBe('/lideranca/compromisso/missa');
    await usuario.click(pergunta.getByRole('button', { name: 'Sair sem salvar' }));
    await waitFor(() => expect(endereco()).toBe('/'));
    expect(noBanco('Missa 27/12')).toBeTruthy();
  });

  it('salva e sai', async () => {
    const { usuario } = abrir('/lideranca/compromisso/missa', victor);
    await usuario.type(await screen.findByLabelText('Título'), ' Solene');
    await usuario.click(screen.getByRole('button', { name: 'Fechar' }));
    await usuario.click(await screen.findByRole('button', { name: 'Salvar e sair' }));
    await waitFor(() => expect(endereco()).toBe('/lideranca'));
    expect(noBanco('Missa 27/12 Solene')).toBeTruthy();
  });

  it('volta para a lista quando o compromisso não existe', async () => {
    abrir('/lideranca/compromisso/nao-existe', victor);
    await waitFor(() => expect(endereco()).toBe('/lideranca'));
  });
});

describe('cancelar, reativar, excluir e duplicar', () => {
  it('cancela com motivo e depois reativa', async () => {
    const { usuario } = abrir('/lideranca/compromisso/missa', victor);
    await usuario.click(await screen.findByRole('button', { name: 'Cancelar evento' }));
    const pergunta = within(await janela('Cancelar Missa 27/12?'));
    await usuario.type(pergunta.getByLabelText('Motivo (opcional)'), 'Chuva forte');
    await usuario.click(pergunta.getByRole('button', { name: 'Cancelar evento' }));
    await waitFor(() => expect(endereco()).toBe('/lideranca'));
    expect(noBanco('Missa 27/12')).toMatchObject({
      status: 'cancelado',
      motivo_cancelamento: 'Chuva forte',
    });
    expect(lerBanco().musica.missa).toBeTruthy();

    await usuario.click(screen.getByRole('link', { name: /^Editar Missa 27\/12/ }));
    expect(await screen.findByText('Motivo: Chuva forte')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancelar evento' })).toBeNull();
    await usuario.click(screen.getByRole('button', { name: 'Reativar evento' }));
    await waitFor(() => expect(endereco()).toBe('/lideranca'));
    expect(noBanco('Missa 27/12')).toMatchObject({ status: 'ativo', motivo_cancelamento: null });
  });

  it('exclui só depois de confirmar, com escala e repertório', async () => {
    const { usuario } = abrir('/lideranca/compromisso/missa', victor);
    const excluir = { name: 'Excluir definitivamente' };
    await usuario.click(await screen.findByRole('button', excluir));
    await usuario.click(
      within(await janela('Excluir Missa 27/12?')).getByRole('button', { name: 'Voltar' }),
    );
    expect(noBanco('Missa 27/12')).toBeTruthy();
    await usuario.click(screen.getByRole('button', excluir));
    await usuario.click(within(await janela('Excluir Missa 27/12?')).getByRole('button', excluir));
    await waitFor(() => expect(endereco()).toBe('/lideranca'));
    expect(noBanco('Missa 27/12')).toBeUndefined();
    expect(lerBanco().musica.missa).toBeUndefined();
  });

  it('duplica sem a data, ativo, e só cria ao salvar', async () => {
    const total = lerBanco().compromissos.length;
    const { usuario } = abrir('/lideranca/compromisso/vigilia-jovem', victor);
    await usuario.click(await screen.findByRole('button', { name: 'Duplicar compromisso' }));
    const tela = within(await janela('Novo compromisso'));
    expect(tela.getByLabelText('Título')).toHaveProperty('value', 'Vigília Jovem');
    expect(tela.getByLabelText('Data')).toHaveProperty('value', '');
    expect(lerBanco().compromissos).toHaveLength(total);
    await usuario.type(tela.getByLabelText('Data'), '2026-02-09');
    await usuario.click(tela.getByRole('button', { name: 'Salvar compromisso' }));
    await waitFor(() => expect(lerBanco().compromissos).toHaveLength(total + 1));
    expect(lerBanco().compromissos.at(-1)).toMatchObject({
      data: '2026-02-09',
      status: 'ativo',
      motivo_cancelamento: null,
    });
  });
});

describe('dia do calendário', () => {
  it('abre o cadastro com a data do dia, só para o admin, e volta para o calendário', async () => {
    const { usuario } = abrir('/', victor);
    await screen.findByText('Reunião do Grupo');
    await usuario.click(screen.getByRole('button', { name: 'Calendário' }));
    await usuario.click(screen.getByRole('button', { name: 'Terça-feira, 30/12' }));
    const tela = within(await janela('Novo compromisso'));
    expect(tela.getByLabelText('Data')).toHaveProperty('value', '2025-12-30');
    await usuario.type(tela.getByLabelText('Título'), 'Missa Extra');
    await usuario.click(tela.getByRole('radio', { name: /Todos/ }));
    await usuario.type(tela.getByLabelText('Início (opcional)'), '10:00');
    await usuario.type(tela.getByLabelText('Local (opcional)'), 'Matriz');
    await usuario.click(tela.getByRole('button', { name: 'Salvar compromisso' }));
    await waitFor(() => expect(endereco()).toBe('/'));
    expect(await screen.findByRole('button', { name: /30\/12. Missa Extra/ })).toBeTruthy();
  });

  it('para o visitante, só mostra o dia', async () => {
    const { usuario } = abrir('/');
    await screen.findByText('Reunião do Grupo');
    await usuario.click(screen.getByRole('button', { name: 'Calendário' }));
    await usuario.click(screen.getByRole('button', { name: 'Terça-feira, 30/12' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Novo compromisso' })).toBeNull();
  });
});
