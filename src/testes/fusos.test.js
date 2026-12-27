import { afterEach, describe, expect, it } from 'vitest';
import { agoraEmBrasilia, formatarData, jaTerminou } from '../utils/datas';

const fusoOriginal = process.env.TZ;

afterEach(() => {
  if (fusoOriginal === undefined) delete process.env.TZ;
  else process.env.TZ = fusoOriginal;
});

describe.each([
  ['Pacific/Kiritimati', 14],
  ['Asia/Tokyo', 9],
  ['UTC', 0],
  ['Pacific/Pago_Pago', -11],
])('com o aparelho em %s', (fuso, horasDoUtc) => {
  it('mantém o horário e a data de Brasília', () => {
    process.env.TZ = fuso;
    const instante = new Date('2026-12-27T02:00:00Z');
    // Garante que o fuso do aparelho mudou mesmo. Sem isso, o teste não provaria nada.
    expect(instante.getTimezoneOffset()).toBe(horasDoUtc === 0 ? 0 : -horasDoUtc * 60);

    expect(agoraEmBrasilia(instante)).toBe('2026-12-26T23:00:00');
    expect(formatarData('2026-12-26')).toBe('Sáb, 26/12');
    const semFim = { data: '2026-12-26', hora_inicio: '19:00', hora_fim: null };
    expect(jaTerminou(semFim, instante)).toBe(false);
    expect(jaTerminou(semFim, new Date('2026-12-27T03:00:00Z'))).toBe(true);
  });
});
