import Icon from '../Icon/Icon';

/**
 * A paleta das tags, com contraste nos dois temas. "ponto" usa a cor do texto, que aparece bem sobre o
 * cartão. O banco só aceita estas cores.
 */
export const CORES_DE_TAG = {
  azul: {
    nome: 'Azul',
    cores: 'bg-tag-azul-fundo text-tag-azul-texto',
    ponto: 'bg-tag-azul-texto',
  },
  rosa: {
    nome: 'Rosa',
    cores: 'bg-tag-rosa-fundo text-tag-rosa-texto',
    ponto: 'bg-tag-rosa-texto',
  },
  vermelho: {
    nome: 'Vermelho',
    cores: 'bg-tag-vermelho-fundo text-tag-vermelho-texto',
    ponto: 'bg-tag-vermelho-texto',
  },
  cinza: {
    nome: 'Cinza',
    cores: 'bg-tag-cinza-fundo text-tag-cinza-texto',
    ponto: 'bg-tag-cinza-texto',
  },
  verde: {
    nome: 'Verde',
    cores: 'bg-tag-verde-fundo text-tag-verde-texto',
    ponto: 'bg-tag-verde-texto',
  },
  turquesa: {
    nome: 'Turquesa',
    cores: 'bg-tag-turquesa-fundo text-tag-turquesa-texto',
    ponto: 'bg-tag-turquesa-texto',
  },
  marrom: {
    nome: 'Marrom',
    cores: 'bg-tag-marrom-fundo text-tag-marrom-texto',
    ponto: 'bg-tag-marrom-texto',
  },
  roxo: {
    nome: 'Roxo',
    cores: 'bg-tag-roxo-fundo text-tag-roxo-texto',
    ponto: 'bg-tag-roxo-texto',
  },
  dourado: {
    nome: 'Dourado',
    cores: 'bg-tag-dourado-fundo text-tag-dourado-texto',
    ponto: 'bg-tag-dourado-texto',
  },
};

export default function Tag({ tag }) {
  return (
    <span
      className={`max-w-full truncate rounded-tag px-2 py-1 tipo-badge ${CORES_DE_TAG[tag.cor].cores}`}
    >
      {tag.nome}
    </span>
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
  eev02: 'bg-tag-turquesa-fundo text-tag-turquesa-texto',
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
