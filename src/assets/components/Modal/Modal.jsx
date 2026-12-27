import { createContext, use, useId, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ErrorText } from '../Message/Message';
import Button, { IconButton } from '../Button/Button';

const ModalContext = createContext({ fechar: () => undefined });

/** Dá a quem está dentro da janela o mesmo "fechar" do X. */
export function useModal() {
  return use(ModalContext);
}

/**
 * No celular sobe do rodapé, e no computador fica no centro. O elemento dialog do navegador já
 * prende o foco, fecha com Esc e devolve o foco a quem abriu.
 */
export default function Modal({ titulo, riscado = false, aoFechar, podeFechar, children }) {
  const janela = useRef(null);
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

  const fecharSeForFora = (evento) => {
    if (evento.target === janela.current) fechar();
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
        fechar();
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
          <IconButton rotulo="Fechar" icone="fechar" onClick={() => fechar()} />
        </div>
        <ModalContext value={{ fechar: () => fechar() }}>{children}</ModalContext>
      </div>
    </dialog>
  );
}

export function ConfirmModal({ titulo, texto, destaque, children, erro, acoes, aoFechar }) {
  return (
    <Modal titulo={titulo} aoFechar={aoFechar}>
      <p className="text-texto-secundario">{texto}</p>
      {children}
      {destaque && <p>{destaque}</p>}
      {erro && <ErrorText>{erro}</ErrorText>}
      {acoes}
    </Modal>
  );
}

/**
 * No celular, um botão embaixo do outro, com o principal primeiro. No computador, os dois primeiros
 * ficam lado a lado, com o principal à direita.
 */
export function ModalActions({ principal, segunda, voltar = 'Voltar' }) {
  const { fechar } = useModal();
  const botaoDeVoltar = (
    <Button variante="discreto" larguraTotal onClick={fechar}>
      {voltar}
    </Button>
  );
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-2.5 md:flex-row-reverse md:gap-3 md:*:flex-1">
        {principal}
        {segunda || botaoDeVoltar}
      </div>
      {segunda && botaoDeVoltar}
    </div>
  );
}

/** Tela 37: pergunta antes de perder o que a pessoa mudou. */
export function UnsavedModal({ oQueMudou, mudancas, salvando, aoSalvar }) {
  if (!mudancas.perguntando) return null;
  const salvarESair = async () => {
    if (await aoSalvar()) mudancas.sair();
    else mudancas.ficar();
  };
  return (
    <ConfirmModal
      titulo="Sair sem salvar?"
      texto={`${oQueMudou} Se sair agora, essas mudanças se perdem.`}
      aoFechar={mudancas.ficar}
      acoes={
        <ModalActions
          principal={
            <Button carregando={salvando} onClick={() => salvarESair()}>
              Salvar e sair
            </Button>
          }
          segunda={
            <Button variante="secundario" onClick={mudancas.sair}>
              Sair sem salvar
            </Button>
          }
          voltar="Continuar editando"
        />
      }
    />
  );
}

/** Marca que a pessoa veio de outra página do site, para o "fechar" poder voltar. */
const DO_SITE = { doSite: true };

/** Link que abre uma janela com endereço próprio, por cima da página atual. */
export function ModalLink(props) {
  return <Link {...props} state={DO_SITE} />;
}

/** O mesmo que o link, para quando a janela abre por uma ação. */
export function useOpenModal() {
  const navegar = useNavigate();
  return (endereco) => navegar(endereco, { state: DO_SITE });
}

/** Fecha a janela voltando no histórico. Quem abriu o link direto vai para "saida". */
export function useCloseModal(saida) {
  const navegar = useNavigate();
  const { state } = useLocation();
  return () => (state?.doSite ? navegar(-1) : navegar(saida, { replace: true }));
}
