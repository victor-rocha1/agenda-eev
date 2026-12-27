import { describe, expect, it } from 'vitest';
import {
  agoraEmBrasilia,
  formatarData,
  formatarHora,
  formatarMomento,
  formatarPeriodo,
  jaTerminou,
  nomeDoDia,
  nomeDoMes,
  somarDias,
  type Horario,
} from './brasilia';

const compromisso = (data: string, hora_inicio: string, hora_fim: string | null): Horario => ({
  data,
  hora_inicio,
  hora_fim,
});

/** Instante real a partir de um horário de Brasília (UTC-3). */
const emBrasilia = (texto: string) => new Date(`${texto}-03:00`);

describe('agoraEmBrasilia', () => {
  it('usa o dia de Brasília quando em UTC já virou o dia', () => {
    expect(agoraEmBrasilia(new Date('2026-12-27T01:30:00Z'))).toBe('2026-12-26T22:30:00');
  });

  it('escreve a meia-noite como 00, e não como 24', () => {
    expect(agoraEmBrasilia(new Date('2026-12-27T03:00:00Z'))).toBe('2026-12-27T00:00:00');
  });
});

describe('jaTerminou', () => {
  it('com fim, continua até o horário de fim e sai nele', () => {
    const missa = compromisso('2026-12-26', '19:00', '20:30');
    expect(jaTerminou(missa, emBrasilia('2026-12-26T20:29:59'))).toBe(false);
    expect(jaTerminou(missa, emBrasilia('2026-12-26T20:30:00'))).toBe(true);
  });

  it('sem fim, sai na virada do dia', () => {
    const semFim = compromisso('2026-12-26', '19:00', null);
    expect(jaTerminou(semFim, emBrasilia('2026-12-26T23:59:59'))).toBe(false);
    expect(jaTerminou(semFim, emBrasilia('2026-12-27T00:00:00'))).toBe(true);
  });

  it('com fim menor que o início, termina no dia seguinte', () => {
    const vigilia = compromisso('2026-12-26', '22:00', '02:00');
    expect(jaTerminou(vigilia, emBrasilia('2026-12-26T23:00:00'))).toBe(false);
    expect(jaTerminou(vigilia, emBrasilia('2026-12-27T01:59:59'))).toBe(false);
    expect(jaTerminou(vigilia, emBrasilia('2026-12-27T02:00:00'))).toBe(true);
  });

  it('com fim à meia-noite, termina na virada do dia', () => {
    const louvor = compromisso('2026-12-26', '20:00', '00:00');
    expect(jaTerminou(louvor, emBrasilia('2026-12-26T23:59:59'))).toBe(false);
    expect(jaTerminou(louvor, emBrasilia('2026-12-27T00:00:00'))).toBe(true);
  });

  it('atravessa a virada do ano', () => {
    const virada = compromisso('2026-12-31', '22:00', '01:00');
    expect(jaTerminou(virada, emBrasilia('2026-12-31T23:59:59'))).toBe(false);
    expect(jaTerminou(virada, emBrasilia('2027-01-01T00:59:59'))).toBe(false);
    expect(jaTerminou(virada, emBrasilia('2027-01-01T01:00:00'))).toBe(true);
    expect(
      jaTerminou(compromisso('2026-12-31', '22:00', null), emBrasilia('2027-01-01T00:00:00')),
    ).toBe(true);
  });

  it('passa para 29 de fevereiro em ano bissexto', () => {
    const vigilia = compromisso('2028-02-28', '22:00', '01:00');
    expect(jaTerminou(vigilia, emBrasilia('2028-02-29T00:59:59'))).toBe(false);
    expect(jaTerminou(vigilia, emBrasilia('2028-02-29T01:00:00'))).toBe(true);
  });

  it('aceita a hora com segundos, como o Postgres devolve', () => {
    const missa = compromisso('2026-12-26', '19:00:00', '20:30:00');
    expect(jaTerminou(missa, emBrasilia('2026-12-26T20:29:59'))).toBe(false);
    expect(jaTerminou(missa, emBrasilia('2026-12-26T20:30:00'))).toBe(true);
  });
});

describe('textos', () => {
  it('escreve a data como na agenda', () => {
    expect(formatarData('2025-12-27')).toBe('Sáb, 27/12');
    expect(formatarData('2026-12-27')).toBe('Dom, 27/12');
    expect(formatarData('2027-01-01')).toBe('Sex, 01/01');
  });

  it('escreve o dia da semana e o mês por extenso', () => {
    expect(nomeDoDia('2025-12-27')).toBe('Sábado');
    expect(nomeDoMes('2026-03')).toBe('Março');
  });

  it('escreve o horário como na agenda', () => {
    expect(formatarHora('19:00')).toBe('19h00');
    expect(formatarHora('08:05:00')).toBe('08h05');
  });

  it('escreve o período, com ou sem fim', () => {
    expect(formatarPeriodo('19:00', '21:00')).toBe('19h00 às 21h00');
    expect(formatarPeriodo('19:00', null)).toBe('19h00');
  });
});

it('escreve o momento do salvamento em Brasília, com o dia só quando não é hoje', () => {
  const agora = new Date('2025-12-27T23:30:00-03:00');
  expect(formatarMomento('2025-12-27T23:14:00Z', agora)).toBe('às 20h14');
  // No aparelho em UTC já seria dia 27.
  expect(formatarMomento('2025-12-27T02:14:00Z', agora)).toBe('em 26/12, às 23h14');
});

it('soma dias atravessando mês e ano', () => {
  expect(somarDias('2025-12-26', 7)).toBe('2026-01-02');
  expect(somarDias('2026-03-01', -1)).toBe('2026-02-28');
});
