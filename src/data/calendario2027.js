import { mudarMes } from '../utils/compromissos';
import { posicaoNaSemana, somarDias } from '../utils/datas';

/*
 * Calendário de 2027 que o Victor mandou em 27/12/2026. Horário ou local vazio aparece como
 * "a confirmar". Ficaram de fora o Carnaval, a pedido dele, e o que ainda não tem data: retiro de
 * fevereiro, tríduo e festa do Verbo Divino.
 */

const IGREJA = 'Igreja Nossa Senhora da Conceição';
const CANA = 'Associação Família de Caná';
const LOUVOR = 'Noite de Louvor Em Espírito e em Verdade';
const RETIRO = 'Retiro Em Espírito e em Verdade';
const SAO_VICENTE = 'Tríduo Festa São Vicente de Paulo';
const SAO_JUDAS = 'Tríduo Festa de São Judas Tadeu';
const IMACULADA = 'Tríduo da Imaculada Conceição';

/** Data, tipo, título, local, início e descrição. */
const DATAS_MARCADAS = [
  ['2027-01-23', 'noite_louvor', LOUVOR, IGREJA, '19:30'],
  [
    '2027-01-30',
    'evento',
    'Encontro pastorais e movimento Nossa Senhora da Conceição',
    IGREJA,
    '14:00',
  ],
  ['2027-02-08', 'evento', 'Encontro de Carnaval (Em Espírito e em Verdade)', IGREJA, '09:00'],
  ['2027-02-27', 'noite_louvor', 'Noite de Louvor – Pós-Retiro', IGREJA],
  ['2027-03-20', 'noite_louvor', LOUVOR, IGREJA, '19:00'],
  ['2027-03-21', 'missa', 'Domingo de Ramos', IGREJA],
  ['2027-03-25', 'missa', 'Quinta-feira Santa', IGREJA],
  ['2027-03-26', 'missa', 'Paixão de Cristo', IGREJA],
  ['2027-03-27', 'missa', 'Vigília Pascal', IGREJA],
  ['2027-03-28', 'missa', 'Páscoa', IGREJA],
  ['2027-04-10', 'evento', 'Formação para novos membros'],
  ['2027-04-24', 'noite_louvor', LOUVOR, IGREJA],
  ['2027-05-08', 'evento', 'Encontro das Mulheres'],
  ['2027-05-16', 'missa', 'Solenidade de Pentecostes'],
  ['2027-05-21', 'missa', 'Tríduo Santíssima Trindade'],
  ['2027-05-22', 'missa', 'Tríduo Santíssima Trindade (LOUVOR)'],
  ['2027-05-23', 'missa', 'Solenidade da Santíssima Trindade'],
  ['2027-05-29', 'noite_louvor', LOUVOR, IGREJA],
  ['2027-06-26', 'noite_louvor', LOUVOR, IGREJA],
  ['2027-07-17', 'noite_louvor', LOUVOR, IGREJA],
  ['2027-08-06', 'evento', RETIRO, CANA],
  ['2027-08-07', 'evento', RETIRO, CANA],
  ['2027-08-08', 'evento', RETIRO, CANA],
  ['2027-08-14', 'evento', 'Arraiá das Chapéus de Palha', IGREJA, '17:00'],
  ['2027-08-28', 'noite_louvor', `${LOUVOR} (Pós-Retiro)`, IGREJA, '19:30'],
  ['2027-09-25', 'evento', 'Encontro de Mulheres (Em Espírito e em Verdade)', IGREJA, '08:00'],
  ['2027-09-25', 'missa', SAO_VICENTE, null, null, 'Possibilidade de realizar em 24/09.'],
  ['2027-09-26', 'missa', SAO_VICENTE],
  ['2027-09-27', 'missa', SAO_VICENTE],
  ['2027-09-28', 'missa', 'Festa São Vicente de Paulo'],
  ['2027-10-16', 'evento', 'DNJ Verbo Divino', IGREJA],
  ['2027-10-23', 'evento', 'Luau Em Espírito e em Verdade', IGREJA],
  ['2027-10-25', 'missa', SAO_JUDAS, null, null, 'Aniversário de sacerdócio do Padre Marcos.'],
  ['2027-10-26', 'missa', SAO_JUDAS],
  ['2027-10-27', 'missa', SAO_JUDAS],
  ['2027-10-28', 'missa', 'Festa de São Judas Tadeu'],
  ['2027-11-27', 'noite_louvor', LOUVOR],
  ['2027-12-05', 'missa', `${IMACULADA} – 1º dia`],
  ['2027-12-06', 'missa', `${IMACULADA} – 2º dia`],
  ['2027-12-07', 'missa', `${IMACULADA} – 3º dia`],
  ['2027-12-08', 'missa', 'Solenidade da Imaculada Conceição'],
  ['2027-12-18', 'evento', 'Aniversário do Ministério Em Espírito e em Verdade'],
];

export function calendarioDe2027() {
  const marcados = DATAS_MARCADAS.map(([data, tipo, titulo, local, hora_inicio, descricao]) =>
    criar({
      data,
      tipo,
      titulo,
      local,
      hora_inicio,
      descricao,
      // Páscoa, tríduos e festas são para todo mundo.
      quem_ve: tipo === 'missa' ? 'todos' : null,
    }),
  );
  const louvores = marcados.filter(({ tipo }) => tipo === 'noite_louvor');
  return [...marcados, ...louvores.map(intercessaoAntesDe), ...todoMes()].map(
    (compromisso, posicao) => ({ id: `calendario-2027-${posicao + 1}`, ...compromisso }),
  );
}

/** Toda Noite de Louvor tem uma Intercessão na sexta-feira anterior. */
function intercessaoAntesDe({ data }) {
  return criar({
    data: somarDias(data, -1),
    tipo: 'intercessao',
    titulo: 'Intercessão',
    hora_inicio: '19:30',
    hora_fim: '22:00',
  });
}

/** Missas da escala, que só a equipe de música vê, no 2º e no 4º domingo, e a reunião do 2º domingo. */
function todoMes() {
  const meses = Array.from({ length: 12 }, (_, posicao) => mudarMes('2027-01', posicao));
  const compromissos = meses.flatMap((mes) => {
    const [segundo, quarto] = [domingoDoMes(mes, 2), domingoDoMes(mes, 4)];
    const missa = (data, hora_inicio) =>
      criar({ data, hora_inicio, tipo: 'missa', titulo: 'Missa', quem_ve: 'musica' });
    return [
      missa(segundo, '07:00'),
      criar({
        data: segundo,
        hora_inicio: '08:30',
        tipo: 'reuniao',
        quem_ve: 'todos',
        titulo: 'Reunião do Ministério Em Espírito e em Verdade',
      }),
      missa(segundo, '19:00'),
      missa(quarto, '07:00'),
      missa(quarto, '10:30'),
    ];
  });
  // Nesse domingo o foco é o retiro.
  return compromissos.filter(({ data }) => data !== '2027-08-08');
}

function domingoDoMes(mes, qual) {
  const primeiroDia = `${mes}-01`;
  const primeiroDomingo = somarDias(primeiroDia, (7 - posicaoNaSemana(primeiroDia)) % 7);
  return somarDias(primeiroDomingo, 7 * (qual - 1));
}

function criar({ quem_ve, hora_inicio, hora_fim, local, descricao, ...dados }) {
  return {
    ...dados,
    quem_ve: quem_ve ?? null,
    hora_inicio: hora_inicio ?? null,
    hora_fim: hora_fim ?? null,
    local: local ?? null,
    descricao: descricao ?? null,
    exige_preparo: false,
    status: 'ativo',
    motivo_cancelamento: null,
  };
}
