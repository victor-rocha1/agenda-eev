import { Link } from 'react-router';
import Icon, { Spinner } from '../Icon/Icon';

/**
 * Enquanto carrega, o botão não repete a ação nem envia o formulário, mas continua com o foco.
 * O atributo disabled tiraria o foco de quem usa teclado ou leitor de tela.
 */
export function atributosDeAcao({ carregando, onClick, type = 'button', ...resto }) {
  return {
    ...resto,
    type,
    'aria-busy': carregando || undefined,
    'aria-disabled': carregando || undefined,
    onClick: (evento) => {
      if (carregando) evento.preventDefault();
      else onClick?.(evento);
    },
  };
}

const VARIANTES = {
  principal: 'bg-marca-vermelho text-texto-sobre-vermelho enabled:hover:brightness-90',
  secundario: 'border border-borda-controle text-texto-principal enabled:hover:bg-fundo-elevado',
  discreto: 'text-texto-principal enabled:hover:bg-fundo-elevado',
};

const TAMANHOS = {
  padrao: 'h-11 gap-1.5 px-4 tipo-forte lg:h-12 lg:gap-2 lg:px-5',
  compacto: 'toque h-9 gap-1.5 px-3 tipo-rotulo lg:h-11 lg:px-3.5',
};

const DESLIGADO =
  'disabled:cursor-not-allowed disabled:border disabled:border-borda-sutil disabled:bg-fundo-elevado disabled:text-texto-secundario';

const BASE =
  'inline-flex items-center justify-center rounded-controle transition duration-200 not-disabled:not-aria-busy:active:scale-98';

export default function Button({
  children,
  variante = 'principal',
  tamanho = 'padrao',
  icone,
  carregando = false,
  larguraTotal = false,
  ...atributos
}) {
  const tamanhoDoIcone = tamanho === 'compacto' ? 'size-3.5 lg:size-4' : 'size-4';
  return (
    <button
      {...atributosDeAcao({ ...atributos, carregando })}
      className={`${BASE} aria-busy:cursor-progress ${VARIANTES[variante]} ${TAMANHOS[tamanho]} ${DESLIGADO} ${larguraTotal ? 'w-full' : ''}`}
    >
      {carregando ? (
        <Spinner className={tamanhoDoIcone} />
      ) : (
        icone && <Icon nome={icone} className={tamanhoDoIcone} />
      )}
      {children}
    </button>
  );
}

/** Para links de fora: a tela continua aberta, com o que a pessoa estava fazendo. */
export const NOVA_ABA = { target: '_blank', rel: 'noreferrer' };

/** Link com cara de botão, para quando a ação é ir a outra página. */
export function ButtonLink({
  children,
  variante = 'principal',
  tamanho = 'padrao',
  icone,
  larguraTotal = false,
  para,
  novaAba = false,
}) {
  return (
    <Link
      to={para}
      {...(novaAba && NOVA_ABA)}
      className={`${BASE} ${VARIANTES[variante].replace('enabled:', '')} ${TAMANHOS[tamanho]} ${larguraTotal ? 'w-full' : ''}`}
    >
      {icone && <Icon nome={icone} />}
      {children}
    </Link>
  );
}

const TAMANHO_DO_ICONE = 'size-4 lg:size-4.5';
const BASE_DO_ICONE =
  'toque inline-flex size-9 shrink-0 items-center justify-center rounded-controle text-texto-principal transition duration-200 lg:size-11';

export function IconButton({ rotulo, icone, carregando = false, ...atributos }) {
  return (
    <button
      {...atributosDeAcao({ ...atributos, carregando })}
      aria-label={rotulo}
      className={`${BASE_DO_ICONE} not-disabled:not-aria-busy:active:scale-90 enabled:hover:bg-fundo-elevado disabled:cursor-not-allowed disabled:text-borda-controle aria-busy:cursor-progress`}
    >
      {carregando ? (
        <Spinner className={TAMANHO_DO_ICONE} />
      ) : (
        <Icon nome={icone} className={TAMANHO_DO_ICONE} />
      )}
    </button>
  );
}

/** Abre um link de fora em outra aba. */
export function IconLink({ rotulo, icone, para }) {
  return (
    <Link
      to={para}
      {...NOVA_ABA}
      aria-label={rotulo}
      className={`${BASE_DO_ICONE} hover:bg-fundo-elevado active:scale-90`}
    >
      <Icon nome={icone} className={TAMANHO_DO_ICONE} />
    </Link>
  );
}
