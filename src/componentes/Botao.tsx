import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { atributosDeAcao, type AtributosDeBotao } from './acao';
import { Girando } from './Girando';
import { Icone } from './Icone';
import type { NomeDoIcone } from './tracos';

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

interface Aparencia {
  children: ReactNode;
  variante?: keyof typeof VARIANTES;
  tamanho?: keyof typeof TAMANHOS;
  icone?: NomeDoIcone;
  larguraTotal?: boolean;
}

interface Props extends Aparencia, Omit<AtributosDeBotao, 'children'> {
  carregando?: boolean;
}

const BASE =
  'inline-flex items-center justify-center rounded-controle transition duration-200 not-disabled:not-aria-busy:active:scale-98';

export function Botao({
  children,
  variante = 'principal',
  tamanho = 'padrao',
  icone,
  carregando = false,
  larguraTotal = false,
  ...atributos
}: Props) {
  const tamanhoDoIcone = tamanho === 'compacto' ? 'size-3.5 lg:size-4' : 'size-4';
  return (
    <button
      {...atributosDeAcao({ ...atributos, carregando })}
      className={`${BASE} aria-busy:cursor-progress ${VARIANTES[variante]} ${TAMANHOS[tamanho]} ${DESLIGADO} ${larguraTotal ? 'w-full' : ''}`}
    >
      {carregando ? (
        <Girando className={tamanhoDoIcone} />
      ) : (
        icone && <Icone nome={icone} className={tamanhoDoIcone} />
      )}
      {children}
    </button>
  );
}

/** Para links de fora: a tela continua aberta, com o que a pessoa estava fazendo. */
export const NOVA_ABA = { target: '_blank', rel: 'noreferrer' };

/** Link com cara de botão, para quando a ação é ir a outra página. */
export function LinkBotao({
  children,
  variante = 'principal',
  tamanho = 'padrao',
  icone,
  larguraTotal = false,
  para,
  novaAba = false,
}: Aparencia & { para: string; novaAba?: boolean }) {
  return (
    <Link
      to={para}
      {...(novaAba && NOVA_ABA)}
      className={`${BASE} ${VARIANTES[variante].replace('enabled:', '')} ${TAMANHOS[tamanho]} ${larguraTotal ? 'w-full' : ''}`}
    >
      {icone && <Icone nome={icone} />}
      {children}
    </Link>
  );
}
