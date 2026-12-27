/*
 * O mesmo que supabase/migrations cria: tags e modelos de repertório. Mais os lugares de 2027, que
 * entram pela instalacao.sql. O site não usa este arquivo: ele lê tudo do banco.
 */

export const MODELOS = [
  {
    codigo: 'missa',
    nome: 'Missa',
    blocos: [
      'Acendimento da Vela',
      'Entrada',
      'Ato Penitencial',
      'Hino de Louvor',
      'Ofertório',
      'Santo',
      'Cordeiro',
      'Antífona de comunhão',
      'Comunhão',
      'Final',
    ],
  },
  {
    codigo: 'noite_louvor',
    nome: 'Noite de Louvor',
    blocos: ['Marianas', 'Animadas', 'Oração'],
  },
];

/** "quem_ve" vazio: a pessoa escolhe em cada compromisso. */
const criarTag = ([codigo, nome, cor, quem_ve, tem_repertorio = false, modelo = null]) => ({
  codigo,
  nome,
  cor,
  quem_ve,
  tem_repertorio,
  modelo,
  arquivada: false,
});

export const TAGS = [
  ['missa', 'Missa', 'azul', null, true, 'missa'],
  ['noite_louvor', 'Noite de Louvor', 'rosa', 'todos', true, 'noite_louvor'],
  ['intercessao', 'Intercessão', 'vermelho', 'membros'],
  ['evento', 'Evento', 'cinza', 'todos'],
  ['missao', 'Missão', 'verde', 'todos', true],
  ['ensaio', 'Ensaio', 'turquesa', 'musica'],
  ['reuniao', 'Reunião', 'marrom', null],
].map(criarTag);

/** Os lugares do calendário de 2027. O endereço de cada um a liderança preenche. */
export const LUGARES = [
  { id: 'conceicao', nome: 'Igreja Nossa Senhora da Conceição', endereco: null },
  { id: 'cana', nome: 'Associação Família de Caná', endereco: null },
];
