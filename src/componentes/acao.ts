import type { ButtonHTMLAttributes, MouseEvent } from 'react';

export type AtributosDeBotao = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>;

/**
 * Enquanto carrega, o botão não repete a ação nem envia o formulário, mas continua com o foco.
 * O atributo disabled tiraria o foco de quem usa teclado ou leitor de tela.
 */
export function atributosDeAcao({
  carregando,
  onClick,
  type = 'button',
  ...resto
}: AtributosDeBotao & { carregando: boolean }) {
  return {
    ...resto,
    type,
    'aria-busy': carregando || undefined,
    'aria-disabled': carregando || undefined,
    onClick: (evento: MouseEvent<HTMLButtonElement>) => {
      if (carregando) evento.preventDefault();
      else onClick?.(evento);
    },
  };
}
