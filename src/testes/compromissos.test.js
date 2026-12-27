import { describe, expect, it } from 'vitest';
import { agruparPorMes, diasDoCalendario, futuros, mudarMes, proximo } from '../utils/compromissos';

const criar = (dados) => ({
  id: dados.titulo ?? 'x',
  titulo: 'Missa',
  tipo: 'missa',
  data: '2025-12-27',
  hora_inicio: '19:00',
  hora_fim: '20:30',
  local: 'Matriz',
  descricao: null,
  status: 'ativo',
  motivo_cancelamento: null,
  ...dados,
});
const emBrasilia = (texto) => new Date(`${texto}-03:00`);
const titulos = (lista) => lista.map((c) => c.titulo);

describe('futuros', () => {
  it('ordena por data e horário e tira o que já terminou', () => {
    const lista = [
      criar({ titulo: 'C', data: '2026-01-03' }),
      criar({ titulo: 'B', hora_inicio: '20:00', hora_fim: '21:00' }),
      criar({ titulo: 'A' }),
      criar({ titulo: 'Passou', data: '2025-12-25' }),
    ];
    expect(titulos(futuros(lista, emBrasilia('2025-12-27T19:30:00')))).toEqual(['A', 'B', 'C']);
    expect(titulos(futuros(lista, emBrasilia('2025-12-27T20:30:00')))).toEqual(['B', 'C']);
  });

  it('mantém o de ontem que passa da meia-noite até ele terminar', () => {
    const vigilia = [criar({ data: '2025-12-26', hora_inicio: '22:00', hora_fim: '02:00' })];
    expect(futuros(vigilia, emBrasilia('2025-12-27T01:59:00'))).toHaveLength(1);
    expect(futuros(vigilia, emBrasilia('2025-12-27T02:00:00'))).toHaveLength(0);
  });

  it('mostra primeiro, no dia, o que ainda não tem horário, e mantém até o dia acabar', () => {
    const lista = [
      criar({ titulo: 'Missa', data: '2027-03-28', hora_inicio: '07:00', hora_fim: null }),
      criar({ titulo: 'Páscoa', data: '2027-03-28', hora_inicio: null, hora_fim: null }),
    ];
    expect(titulos(futuros(lista, emBrasilia('2027-03-28T23:59:00')))).toEqual(['Páscoa', 'Missa']);
    expect(futuros(lista, emBrasilia('2027-03-29T00:00:00'))).toHaveLength(0);
  });

  it('mantém os cancelados', () => {
    expect(
      futuros([criar({ status: 'cancelado' })], emBrasilia('2025-12-26T12:00:00')),
    ).toHaveLength(1);
  });
});

it('agruparPorMes separa o mesmo mês de anos diferentes', () => {
  const grupos = agruparPorMes([
    criar({ titulo: 'A', data: '2025-12-27' }),
    criar({ titulo: 'B', data: '2026-01-03' }),
    criar({ titulo: 'C', data: '2026-12-27' }),
  ]);
  expect(grupos.map((g) => [g.mes, titulos(g.compromissos)])).toEqual([
    ['2025-12', ['A']],
    ['2026-01', ['B']],
    ['2026-12', ['C']],
  ]);
});

describe('proximo', () => {
  it('pula os cancelados', () => {
    const lista = [criar({ titulo: 'A', status: 'cancelado' }), criar({ titulo: 'B' })];
    expect(proximo(lista)?.titulo).toBe('B');
  });

  it('não existe quando só há cancelados', () => {
    expect(proximo([criar({ status: 'cancelado' })])).toBeUndefined();
  });
});

describe('calendário', () => {
  it('dezembro de 2025 vai de 30/11 a 03/01, como no Figma', () => {
    const dias = diasDoCalendario('2025-12');
    expect(dias).toHaveLength(35);
    expect([dias[0], dias.at(-1)]).toEqual(['2025-11-30', '2026-01-03']);
  });

  it('usa quatro ou seis semanas quando o mês pede', () => {
    expect(diasDoCalendario('2026-02')).toHaveLength(28);
    expect(diasDoCalendario('2026-08')).toHaveLength(42);
  });

  it('troca de mês atravessando o ano', () => {
    expect(mudarMes('2025-12', 1)).toBe('2026-01');
    expect(mudarMes('2026-01', -1)).toBe('2025-12');
  });
});
