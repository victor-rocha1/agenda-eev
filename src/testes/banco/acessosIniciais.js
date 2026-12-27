/* O mesmo que supabase/migrations cria: quais acessos existem e o que cada um pode no começo. */

export const PAPEIS = [
  { codigo: 'membro', nome: 'Membro', explicacao: 'Vê só a agenda pública.' },
  { codigo: 'eev02', nome: 'Músico', explicacao: 'Vê a Música e monta a escala e o repertório.' },
  {
    codigo: 'eevadm',
    nome: 'Liderança',
    explicacao: 'Faz tudo: cadastra compromissos e muda os acessos.',
  },
];

export const FUNCIONALIDADES = [
  {
    codigo: 'ver_musica',
    nome: 'Ver a Música',
    explicacao: 'Lista, escala e repertório dos compromissos.',
  },
  {
    codigo: 'montar_musica',
    nome: 'Montar escala e repertório',
    explicacao: 'Colocar nomes, músicas e links.',
  },
  {
    codigo: 'cadastrar_compromissos',
    nome: 'Cadastrar e editar compromissos',
    explicacao: 'Criar, mudar, cancelar e excluir.',
  },
  {
    codigo: 'mudar_textos',
    nome: 'Alterar tags, endereços, etc',
    explicacao: 'Títulos e compromissos',
  },
  {
    codigo: 'gerenciar_acessos',
    nome: 'Gerenciar acessos',
    explicacao: 'Mudar o acesso das pessoas e esta tabela.',
  },
];

export const PERMISSOES = [
  ...FUNCIONALIDADES.map(({ codigo }) => ({ papel: 'eevadm', funcionalidade: codigo })),
  { papel: 'eev02', funcionalidade: 'ver_musica' },
  { papel: 'eev02', funcionalidade: 'montar_musica' },
];

/** Pessoas de mentira, as mesmas do Figma. Só para os dados de exemplo e os testes. */
export const PESSOAS = [
  { id: 'victor', nome: 'Victor', email: 'victor@exemplo.com', papeis: ['eev02', 'eevadm'] },
  { id: 'maria', nome: 'Maria', email: 'maria@exemplo.com', papeis: ['eevadm'] },
  { id: 'ana', nome: 'Ana', email: 'ana@exemplo.com', papeis: ['eev02'] },
  { id: 'lucas', nome: 'Lucas', email: 'lucas@exemplo.com', papeis: ['eev02'] },
  { id: 'pedro', nome: 'Pedro', email: 'pedro@exemplo.com', papeis: ['eev02'] },
  { id: 'joao', nome: 'João', email: 'joao@exemplo.com', papeis: [] },
];
