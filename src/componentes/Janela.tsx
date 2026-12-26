import { useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { BotaoIcone } from './BotaoIcone';

interface Props {
  titulo: string;
  aoFechar: () => void;
  children: ReactNode;
}

/**
 * No celular sobe do rodapé, e no computador fica no centro. O elemento dialog do navegador já
 * prende o foco, fecha com Esc e devolve o foco a quem abriu.
 */
export function Janela({ titulo, aoFechar, children }: Props) {
  const janela = useRef<HTMLDialogElement>(null);
  const idDoTitulo = useId();

  useLayoutEffect(() => {
    const elemento = janela.current;
    elemento?.showModal();
    // Precisa fechar antes de sair da página, senão o navegador não devolve o foco.
    // Por isso é useLayoutEffect: a limpeza do useEffect roda tarde demais.
    return () => elemento?.close();
  }, []);

  const fecharSeForFora = (evento: MouseEvent<HTMLDialogElement>) => {
    if (evento.target === janela.current) aoFechar();
  };

  return (
    // O teclado fecha com Esc e com o botão Fechar. O clique aqui é só para quem toca fora.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={janela}
      aria-labelledby={idDoTitulo}
      onClick={fecharSeForFora}
      onCancel={(evento) => {
        evento.preventDefault();
        aoFechar();
      }}
      className="mt-auto mb-0 max-h-[calc(100dvh-24px)] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-modal border border-borda-sutil bg-fundo-superficie text-texto-principal backdrop:bg-fundo-escurecimento backdrop:opacity-72 md:m-auto md:max-w-140 md:rounded-modal"
    >
      <div className="flex flex-col gap-5 px-5 pt-3 pb-7 lg:px-7 lg:pt-5">
        <div className="flex items-center gap-2">
          <h2 id={idDoTitulo} className="min-w-0 flex-1 tipo-secao break-words">
            {titulo}
          </h2>
          <BotaoIcone rotulo="Fechar" icone="fechar" onClick={aoFechar} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
