import type { Compromisso } from '../compromissos/compromisso';
import { diaEMes, hojeEmBrasilia, somarDias } from '../datas/brasilia';
import type { MusicaSalva } from '../musica/repertorio';

type Dados = Partial<Compromisso> & Pick<Compromisso, 'titulo' | 'tipo'>;

/** Compromissos das telas do Figma, contados a partir de hoje. Saem quando o Supabase entrar. */
export function compromissosDeExemplo(): Compromisso[] {
  const hoje = hojeEmBrasilia();
  const noDia = (emDias: number) => somarDias(hoje, emDias);
  const criar = (id: string, emDias: number, dados: Dados): Compromisso => ({
    id,
    participantes: null,
    data: noDia(emDias),
    hora_inicio: '19:00:00',
    hora_fim: '20:30:00',
    local: 'Matriz',
    descricao: null,
    exige_preparo: false,
    status: 'ativo',
    motivo_cancelamento: null,
    ...dados,
  });

  return [
    criar('missa-de-novembro', -27, { titulo: `Missa ${diaEMes(noDia(-27))}`, tipo: 'missa' }),
    criar('ensaio-passado', -17, {
      titulo: 'Ensaio Geral',
      tipo: 'ensaio',
      hora_inicio: '20:00:00',
      hora_fim: '22:00:00',
      local: 'Salão Paroquial',
    }),
    criar('missa-passada', -12, { titulo: 'Missa de Domingo', tipo: 'missa' }),
    criar('reuniao-do-grupo', 1, {
      titulo: 'Reunião do Grupo',
      tipo: 'reuniao',
      participantes: 'todos',
      hora_fim: '21:00:00',
      local: 'Salão Paroquial',
    }),
    criar('missa', 1, { titulo: `Missa ${diaEMes(noDia(1))}`, tipo: 'missa' }),
    criar('missa-da-juventude', 2, {
      titulo: 'Missa da Juventude',
      tipo: 'missa',
      descricao: 'Missa animada pelo ministério. Convide sua família e seus amigos.',
      exige_preparo: true,
    }),
    criar('ensaio-geral', 4, {
      titulo: 'Ensaio Geral',
      tipo: 'ensaio',
      hora_inicio: '20:00:00',
      hora_fim: '22:00:00',
      local: 'Salão Paroquial',
    }),
    criar('intercessao', 5, {
      titulo: 'Noite de Intercessão',
      tipo: 'intercessao',
      hora_inicio: '20:00:00',
      hora_fim: '21:30:00',
      local: 'Capela',
    }),
    criar('noite-de-louvor', 8, {
      titulo: 'Noite de Louvor',
      tipo: 'noite_louvor',
      hora_inicio: '19:30:00',
      hora_fim: '22:00:00',
      local: 'Quadra da Paróquia',
      exige_preparo: true,
    }),
    criar('reuniao-de-coordenadores', 10, {
      titulo: 'Reunião de Coordenadores',
      tipo: 'reuniao',
      participantes: 'administracao',
      hora_inicio: '20:00:00',
      hora_fim: '21:30:00',
      local: 'Sala da coordenação',
    }),
    criar('reuniao-da-musica', 12, {
      titulo: 'Reunião da Música',
      tipo: 'reuniao',
      participantes: 'musica',
      hora_inicio: '20:00:00',
      hora_fim: '21:00:00',
      local: 'Sala de ensaio',
    }),
    criar('vigilia-jovem', 14, {
      titulo: 'Vigília Jovem',
      tipo: 'noite_louvor',
      hora_inicio: '21:00:00',
      hora_fim: '23:00:00',
      local: 'Capela',
      status: 'cancelado',
      motivo_cancelamento: 'A capela estará em reforma nesse dia.',
    }),
    criar('missao-na-comunidade', 16, {
      titulo: 'Missão na Comunidade',
      tipo: 'missao',
      hora_inicio: '08:00:00',
      hora_fim: '12:00:00',
      local: 'Praça da Matriz',
    }),
  ];
}

export const MUSICOS_DE_EXEMPLO = [
  { id: 'ana', nome: 'Ana' },
  { id: 'lucas', nome: 'Lucas' },
  { id: 'pedro', nome: 'Pedro' },
  { id: 'victor', nome: 'Victor' },
];

/** Escala e repertório da tela 09 do Figma. */
export function musicaDeExemplo(): Record<string, MusicaSalva> {
  const bloco = (nome: string, musicas: [string | null, string | null][] = []) => ({
    nome,
    extra: false,
    pulado: false,
    musicas: musicas.map(([titulo, codigo]) => ({
      nome: titulo,
      link: codigo && `https://youtu.be/${codigo}`,
    })),
  });
  return {
    missa: {
      versao: 1,
      salvo_por: 'Ana',
      salvo_em: new Date().toISOString(),
      escala: MUSICOS_DE_EXEMPLO.map(({ id, nome }) => ({ usuario_id: id, nome })),
      link_cifra: 'https://cifraclub.com.br/lista',
      modelo: 'missa',
      blocos: [
        bloco('Acendimento da Vela', [['Ó luz do Senhor', null]]),
        bloco('Entrada', [[null, '8sROw9JbXXk']]),
        bloco('Ato Penitencial', [['Kyrie', 'p3__LsTHMzQ']]),
        bloco('Hino de Louvor', [[null, 'ZXe18U2uim8']]),
        bloco('Ofertório', [['Recebe o que é teu', '574zC03S5bg']]),
        bloco('Santo', [[null, '5H1PyuRNVqs']]),
        bloco('Cordeiro', [[null, 'hmBW49XO2iU']]),
        { ...bloco('Antífona de comunhão'), pulado: true },
        bloco('Comunhão', [['Da cepa brotou a rama', 'Ber9aLTKWWo']]),
        bloco('Final', [['Oração pela família', 'CLs-TAghQcw']]),
      ],
    },
    'noite-de-louvor': {
      versao: 1,
      salvo_por: 'Ana',
      salvo_em: new Date().toISOString(),
      escala: MUSICOS_DE_EXEMPLO.map(({ id, nome }) => ({ usuario_id: id, nome })),
      link_cifra: 'https://cifraclub.com.br/lista',
      modelo: 'noite_louvor',
      blocos: [
        bloco('Marianas', [
          ['Maria de Nazaré', 'exemplo-1'],
          ['Consagração a Nossa Senhora', null],
        ]),
        bloco('Animadas', [
          ['Erguei as mãos', 'exemplo-2'],
          ['Eu navegarei', 'exemplo-3'],
        ]),
        bloco('Oração', [
          ['Vem, Espírito Santo', 'exemplo-4'],
          [null, 'exemplo-5'],
        ]),
      ],
    },
  };
}
