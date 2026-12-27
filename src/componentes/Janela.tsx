import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { BotaoIcone } from './BotaoIcone';

const ContextoDaJanela = createContext<{ fechar: () => void }>({ fechar: () => undefined });

/** Dá a quem está dentro da janela o mesmo "fechar" do X. */
export function useJanela() {
  return use(ContextoDaJanela);
}

interface Props {
  titulo: string;
  /** Risca o título de um compromisso cancelado. */
  riscado?: boolean;
  aoFechar: () => void;
  /** Quando devolve falso, a janela continua aberta. Serve para perguntar antes de perder algo. */
  podeFechar?: () => boolean;
  children: ReactNode;
}

/**
 * No celular sobe do rodapé, e no computador fica no centro. O elemento dialog do navegador já
 * prende o foco, fecha com Esc e devolve o foco a quem abriu.
 */
export function Janela({ titulo, riscado = false, aoFechar, podeFechar, children }: Props) {
  const janela = useRef<HTMLDialogElement>(null);
  const idDoTitulo = useId();

  useLayoutEffect(() => {
    const elemento = janela.current;
    elemento?.showModal();
    // Precisa fechar antes de sair da página, senão o navegador não devolve o foco.
    // Por isso é useLayoutEffect: a limpeza do useEffect roda tarde demais.
    return () => elemento?.close();
  }, []);

  /** Espera a janela sair de cena antes de avisar quem a abriu. */
  const fechar = async () => {
    const elemento = janela.current;
    if (!elemento?.open || podeFechar?.() === false) return;
    elemento.close();
    const saidas = elemento.getAnimations?.({ subtree: true }) ?? [];
    await Promise.allSettled(saidas.map((saida) => saida.finished));
    aoFechar();
  };

  const fecharSeForFora = (evento: MouseEvent<HTMLDialogElement>) => {
    if (evento.target === janela.current) void fechar();
  };

  return (
    // O teclado fecha com Esc e com o botão Fechar. O clique aqui é só para quem toca fora.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={janela}
      aria-labelledby={idDoTitulo}
      onClick={fecharSeForFora}
      onCancel={(evento) => {
        // Um campo de data ou uma janela de cima também avisam por aqui.
        if (evento.target !== janela.current) return;
        evento.preventDefault();
        void fechar();
      }}
      className="janela mt-auto mb-0 max-h-[calc(100dvh-24px)] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-modal border border-borda-sutil bg-fundo-superficie text-texto-principal md:m-auto md:max-w-140 md:rounded-modal"
    >
      <div className="flex flex-col gap-5 px-5 pt-3 pb-7 lg:px-7 lg:pt-5">
        <div className="flex items-center gap-2">
          <h2
            id={idDoTitulo}
            className={`min-w-0 flex-1 tipo-secao break-words ${riscado ? 'line-through' : ''}`}
          >
            {titulo}
          </h2>
          <BotaoIcone rotulo="Fechar" icone="fechar" onClick={() => void fechar()} />
        </div>
        <ContextoDaJanela value={{ fechar: () => void fechar() }}>{children}</ContextoDaJanela>
      </div>
    </dialog>
  );
}
