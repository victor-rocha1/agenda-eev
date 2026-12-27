import Icon from '../Icon/Icon';

/** "ponto" usa a cor do texto da tag, que aparece bem sobre o cartão nos dois temas. */
export const TIPOS = {
  missa: {
    rotulo: 'Missa',
    cores: 'bg-tag-missa-fundo text-tag-missa-texto',
    ponto: 'bg-tag-missa-texto',
  },
  noite_louvor: {
    rotulo: 'Noite de Louvor',
    cores: 'bg-tag-louvor-fundo text-tag-louvor-texto',
    ponto: 'bg-tag-louvor-texto',
  },
  intercessao: {
    rotulo: 'Intercessão',
    cores: 'bg-tag-intercessao-fundo text-tag-intercessao-texto',
    ponto: 'bg-tag-intercessao-texto',
  },
  evento: {
    rotulo: 'Evento',
    cores: 'bg-tag-evento-fundo text-tag-evento-texto',
    ponto: 'bg-tag-evento-texto',
  },
  missao: {
    rotulo: 'Missão',
    cores: 'bg-tag-missao-fundo text-tag-missao-texto',
    ponto: 'bg-tag-missao-texto',
  },
  ensaio: {
    rotulo: 'Ensaio',
    cores: 'bg-tag-ensaio-fundo text-tag-ensaio-texto',
    ponto: 'bg-tag-ensaio-texto',
  },
  reuniao: {
    rotulo: 'Reunião',
    cores: 'bg-tag-reuniao-fundo text-tag-reuniao-texto',
    ponto: 'bg-tag-reuniao-texto',
  },
};

/** Na ordem em que aparecem nos filtros e no cadastro. */
export const OPCOES_DE_TIPO = Object.keys(TIPOS).map((valor) => ({
  valor,
  rotulo: TIPOS[valor].rotulo,
}));

export default function Tag({ tipo }) {
  const { rotulo, cores } = TIPOS[tipo];
  return (
    <span className={`rounded-tag px-2 py-1 tipo-badge whitespace-nowrap ${cores}`}>{rotulo}</span>
  );
}

export function CanceledTag() {
  return (
    <span className="rounded-tag border border-borda-controle px-2 py-1 tipo-badge whitespace-nowrap text-texto-principal">
      [CANCELADO]
    </span>
  );
}

const CORES_DO_ACESSO = {
  eevadm: 'bg-texto-principal text-texto-invertido',
  eev02: 'bg-tag-ensaio-fundo text-tag-ensaio-texto',
};

/** Acesso de uma pessoa: Membro, Músico, Liderança. */
export function AccessTag({ codigo, nome }) {
  const cores = CORES_DO_ACESSO[codigo] ?? 'bg-fundo-elevado text-texto-secundario';
  return (
    <span className={`rounded-tag px-2 py-1 tipo-badge whitespace-nowrap ${cores}`}>{nome}</span>
  );
}

/** Só para a equipe. A agenda pública nunca recebe essa informação do banco. */
export function PrepTag() {
  return (
    <span className="flex items-center gap-1.5 tipo-badge whitespace-nowrap text-texto-principal">
      <Icon nome="relogio" className="size-3.5" />
      Exige preparo
    </span>
  );
}
