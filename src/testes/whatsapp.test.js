import { describe, expect, it } from 'vitest';
import { textoDaAgenda, textoDaMusica, textoDoCompromisso } from '../utils/whatsapp';

const criar = (dados) => ({
  id: 'x',
  titulo: 'Missa 27/12',
  tipo: 'missa',
  data: '2025-12-27',
  hora_inicio: '19:00:00',
  hora_fim: '20:30:00',
  local: 'Matriz',
  descricao: null,
  status: 'ativo',
  motivo_cancelamento: null,
  ...dados,
});
const agora = new Date('2025-12-26T12:00:00-03:00');

const agenda = [
  criar({ titulo: 'Missão na Comunidade', tipo: 'missao', data: '2025-12-28' }),
  criar({
    titulo: 'Reunião do Grupo',
    tipo: 'reuniao',
    hora_fim: '21:00',
    local: 'Salão Paroquial',
  }),
  criar({ titulo: 'Noite de Louvor', tipo: 'noite_louvor' }),
  criar({
    titulo: 'Vigília Jovem',
    tipo: 'noite_louvor',
    data: '2026-01-09',
    hora_inicio: '21:00',
    hora_fim: null,
    local: 'Capela',
    status: 'cancelado',
    motivo_cancelamento: 'Reforma',
  }),
  criar({ titulo: 'Retiro', tipo: 'evento', data: '2026-03-01' }),
  criar({ titulo: 'Já passou', tipo: 'evento', data: '2025-12-25' }),
];

describe('textoDaAgenda', () => {
  const seteDias = `📅 *Agenda semanal do Ministério*

> *Sáb, 27/12*

*Noite de Louvor*
🕒 19h00 às 20h30
📍 Matriz

*Reunião do Grupo*
🕒 19h00 às 21h00
📍 Salão Paroquial

> *Dom, 28/12*

*Missão na Comunidade*
🕒 19h00 às 20h30
📍 Matriz`;

  it('7 dias, agrupado por dia', () => {
    expect(textoDaAgenda(agenda, '7', agora, 'Agenda do Ministério')).toBe(seteDias);
  });

  it('30 dias inclui o cancelado, sem fim e sem mostrar o motivo', () => {
    expect(textoDaAgenda(agenda, '30', agora, 'Agenda do Ministério'))
      .toBe(`${seteDias.replace('semanal', 'mensal')}

> *Sex, 09/01*

❌ *[CANCELADO]* ~Vigília Jovem~
🕒 21h00
📍 Capela`);
  });

  it('leva as missas que aparecem para todos, como as de tríduo', () => {
    const triduo = criar({ titulo: 'Tríduo Festa de São Judas Tadeu' });
    expect(textoDaAgenda([triduo], '7', agora, 'Agenda')).toContain(
      '*Tríduo Festa de São Judas Tadeu*',
    );
  });

  it('tudo inclui o que está longe', () => {
    expect(textoDaAgenda(agenda, 'tudo', agora, 'Agenda do Ministério')).toMatch(
      /> \*Dom, 01\/03\*\n\n\*Retiro\*\n🕒 [^\n]+\n📍 Matriz$/,
    );
  });

  it('o título diz o período escolhido', () => {
    const titulo = (periodo, texto) => textoDaAgenda(agenda, periodo, agora, texto).split('\n')[0];
    expect(titulo('7', 'Agenda do Ministério 2027')).toBe('📅 *Agenda semanal do Ministério 2027*');
    expect(titulo('30', 'Agenda do Ministério 2027')).toBe('📅 *Agenda mensal do Ministério 2027*');
    expect(titulo('tudo', 'Agenda do Ministério 2027')).toBe(
      '📅 *Agenda anual do Ministério 2027*',
    );
  });

  it('um título que não começa com Agenda ganha o período no fim', () => {
    expect(textoDaAgenda(agenda, '7', agora, 'Compromissos do grupo')).toContain(
      '📅 *Compromissos do grupo: agenda semanal*',
    );
  });

  it('o limite de 7 dias inclui o sétimo dia e para nele', () => {
    const noLimite = [
      criar({ titulo: 'Dentro', tipo: 'evento', data: '2026-01-02' }),
      criar({ titulo: 'Fora', tipo: 'evento', data: '2026-01-03' }),
    ];
    const texto = textoDaAgenda(noLimite, '7', agora, 'Agenda do Ministério');
    expect(texto).toContain('Dentro');
    expect(texto).not.toContain('Fora');
  });

  it('põe em itálico o que falta confirmar', () => {
    const semDefinir = criar({ tipo: 'evento', hora_inicio: null, hora_fim: null, local: null });
    expect(textoDaAgenda([semDefinir], '7', agora, 'Agenda do Ministério')).toContain(
      '\n🕒 _Horário a confirmar_\n📍 _Local a confirmar_',
    );
  });

  it('sem compromissos no período, não gera texto', () => {
    expect(
      textoDaAgenda(
        [criar({ tipo: 'evento', data: '2026-03-01' })],
        '7',
        agora,
        'Agenda do Ministério',
      ),
    ).toBeNull();
  });
});

describe('textoDoCompromisso', () => {
  it('traz título, data, horário, local e descrição', () => {
    expect(textoDoCompromisso(criar({ descricao: 'Convide sua família.' }))).toBe(
      '*Missa 27/12*\n📅 Sáb, 27/12\n🕒 19h00 às 20h30\n📍 Matriz\n\nConvide sua família.',
    );
  });

  it('sem fim e sem descrição, não deixa sobra', () => {
    expect(textoDoCompromisso(criar({ hora_fim: null, descricao: '  ' }))).toBe(
      '*Missa 27/12*\n📅 Sáb, 27/12\n🕒 19h00\n📍 Matriz',
    );
  });

  it.each([
    [
      { hora_inicio: null, hora_fim: null, local: null },
      '🕒 _Horário a confirmar_\n📍 _Local a confirmar_',
    ],
    [{ hora_inicio: null, hora_fim: null }, '🕒 _Horário a confirmar_\n📍 Matriz'],
    [{ local: null }, '🕒 19h00 às 20h30\n📍 _Local a confirmar_'],
  ])('diz o que falta confirmar: %o', (dados, esperado) => {
    expect(textoDoCompromisso(criar(dados))).toBe(`*Missa 27/12*\n📅 Sáb, 27/12\n${esperado}`);
  });

  it('cancelado começa com [CANCELADO]', () => {
    expect(textoDoCompromisso(criar({ status: 'cancelado' }))).toBe(
      '❌ *[CANCELADO]* ~Missa 27/12~\n📅 Sáb, 27/12\n🕒 19h00 às 20h30\n📍 Matriz',
    );
  });
});

describe('textoDaMusica', () => {
  const bloco = (nome, musicas) => ({
    nome,
    pulado: false,
    musicas,
  });

  it('traz escala, repertório e cifras, com as músicas embaixo de cada parte', () => {
    expect(
      textoDaMusica(criar({}), {
        escala: ['Ana', 'Lucas'],
        blocos: [
          bloco('Acendimento da Vela', [{ nome: 'Ó luz do Senhor', link: null }]),
          bloco('Entrada', [{ nome: null, link: 'https://exemplo.com/a' }]),
          bloco('Ato Penitencial', [{ nome: 'Kyrie', link: 'https://exemplo.com/b' }]),
          { ...bloco('Hino de Louvor', [{ nome: 'Glória', link: null }]), pulado: true },
          bloco('Antífona de comunhão', []),
          bloco('Comunhão', [
            { nome: 'Primeira', link: null },
            { nome: 'Segunda', link: null },
          ]),
        ],
        linkDaCifra: 'https://exemplo.com/lista',
      }),
    ).toBe(`*Missa 27/12*
📅 Sáb, 27/12
🕒 19h00 às 20h30
📍 Matriz

👥 *Escala*
- Ana
- Lucas

🎤 *Repertório*

*Acendimento da Vela*
- Ó luz do Senhor

*Entrada*
- https://exemplo.com/a

*Ato Penitencial*
- Kyrie: https://exemplo.com/b

*Comunhão*
- Primeira
- Segunda

🎸 *Cifras*
https://exemplo.com/lista`);
  });

  it('sem escala, músicas nem cifra, sai só o compromisso', () => {
    expect(
      textoDaMusica(criar({}), {
        escala: [],
        blocos: [{ ...bloco('Santo', [{ nome: 'Santo', link: null }]), pulado: true }],
        linkDaCifra: null,
      }),
    ).toBe('*Missa 27/12*\n📅 Sáb, 27/12\n🕒 19h00 às 20h30\n📍 Matriz');
  });
});
