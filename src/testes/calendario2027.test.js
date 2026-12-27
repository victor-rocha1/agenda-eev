import { describe, expect, it } from 'vitest';
import { TAGS } from '../../supabase/dados/cadastrosIniciais';
import { calendarioDe2027 } from '../../supabase/dados/calendario2027';
import { ehPublico } from '../utils/compromissos';
import { posicaoNaSemana, somarDias } from '../utils/datas';

const DOMINGO = 0;
const SEXTA = 5;
const calendario = calendarioDe2027().map((compromisso) => ({
  ...compromisso,
  tag: TAGS.find(({ codigo }) => codigo === compromisso.tipo),
}));
const comTitulo = (titulo) => calendario.filter((c) => c.titulo.startsWith(titulo));
const datas = (compromissos) => compromissos.map(({ data }) => data);

describe('calendário de 2027', () => {
  it('tem uma Intercessão na sexta antes de cada Noite de Louvor, das 19h30 às 22h', () => {
    const louvores = calendario.filter(({ tipo }) => tipo === 'noite_louvor');
    const intercessoes = calendario.filter(({ tipo }) => tipo === 'intercessao');
    expect(datas(louvores)).toEqual([
      '2027-01-23',
      '2027-02-27',
      '2027-03-20',
      '2027-04-24',
      '2027-05-29',
      '2027-06-26',
      '2027-07-17',
      '2027-08-28',
      '2027-11-27',
    ]);
    expect(datas(intercessoes)).toEqual(datas(louvores).map((data) => somarDias(data, -1)));
    for (const { data, hora_inicio, hora_fim, local } of intercessoes) {
      expect(posicaoNaSemana(data)).toBe(SEXTA);
      expect([hora_inicio, hora_fim, local]).toEqual(['19:30', '22:00', null]);
    }
  });

  it('tem as missas do 2º e do 4º domingo de cada mês, nos horários certos', () => {
    const missas = calendario.filter(({ titulo }) => titulo === 'Missa');
    expect(missas).toHaveLength(46);
    // São as missas da escala: só a equipe de música vê.
    expect(missas.every((missa) => !ehPublico(missa))).toBe(true);
    const horarios = (data) => missas.filter((m) => m.data === data).map((m) => m.hora_inicio);
    expect(horarios('2027-01-10')).toEqual(['07:00', '19:00']);
    expect(horarios('2027-01-24')).toEqual(['07:00', '10:30']);
    // Agosto começa em um domingo.
    expect(horarios('2027-08-22')).toEqual(['07:00', '10:30']);
    expect(missas.every(({ data }) => posicaoNaSemana(data) === DOMINGO)).toBe(true);
  });

  it('tem a reunião do ministério no 2º domingo, às 8h30', () => {
    const reunioes = comTitulo('Reunião do Ministério');
    expect(reunioes).toHaveLength(11);
    expect(reunioes[0]).toMatchObject({
      data: '2027-01-10',
      hora_inicio: '08:30',
      quem_ve: 'membros',
    });
  });

  it('tem um compromisso por dia de retiro e de tríduo, e tríduo é missa', () => {
    expect(datas(comTitulo('Retiro'))).toEqual(['2027-08-06', '2027-08-07', '2027-08-08']);
    const triduos = comTitulo('Tríduo');
    expect(triduos).toHaveLength(11);
    expect(triduos.every((triduo) => triduo.tipo === 'missa' && ehPublico(triduo))).toBe(true);
  });

  it('tem só o retiro no 2º domingo de agosto', () => {
    const noDia = calendario.filter(({ data }) => data === '2027-08-08');
    expect(noDia.map(({ titulo }) => titulo)).toEqual(['Retiro Em Espírito e em Verdade']);
  });

  it('deixa sem horário e sem local o que ainda não foi definido', () => {
    const [ramos] = comTitulo('Domingo de Ramos');
    expect(ramos).toMatchObject({ hora_inicio: null, hora_fim: null });
    const [mulheres] = comTitulo('Encontro das Mulheres');
    expect(mulheres).toMatchObject({ data: '2027-05-08', hora_inicio: null, local: null });
  });

  it('tem a Formação em 10/04, e deixa de fora o Carnaval e o que está sem data', () => {
    expect(datas(comTitulo('Formação'))).toEqual(['2027-04-10']);
    expect(comTitulo('Carnaval')).toEqual([]);
    expect(calendario.some(({ titulo }) => /Festa d[oe] Verbo Divino/.test(titulo))).toBe(false);
    expect(calendario.every(({ data }) => data.startsWith('2027-'))).toBe(true);
  });

  it('não repete o identificador de nenhum compromisso', () => {
    expect(new Set(calendario.map(({ id }) => id)).size).toBe(calendario.length);
  });
});
