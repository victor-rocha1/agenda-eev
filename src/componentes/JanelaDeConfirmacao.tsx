import type { ReactNode } from 'react';
import { Botao } from './Botao';
import { Janela, useJanela } from './Janela';

interface Props {
  titulo: string;
  /** O que vai acontecer. */
  texto: string;
  /** O que a pessoa precisa saber antes de escolher. */
  destaque?: string | undefined;
  /** Campos entre os textos e os botões. */
  children?: ReactNode;
  /** Aparece quando a ação falha, sem fechar a janela. */
  erro?: string | undefined;
  acoes: ReactNode;
  aoFechar: () => void;
}

export function JanelaDeConfirmacao({
  titulo,
  texto,
  destaque,
  children,
  erro,
  acoes,
  aoFechar,
}: Props) {
  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      <p className="text-texto-secundario">{texto}</p>
      {children}
      {destaque && <p>{destaque}</p>}
      {erro && (
        <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
          {erro}
        </p>
      )}
      {acoes}
    </Janela>
  );
}

interface Acoes {
  principal: ReactNode;
  /** Sem ela, o "Voltar" fica ao lado do principal. */
  segunda?: ReactNode;
  /** Botão discreto que só fecha a janela. */
  voltar?: string;
}

/**
 * No celular, um botão embaixo do outro, com o principal primeiro. No computador, os dois primeiros
 * ficam lado a lado, com o principal à direita.
 */
export function AcoesDaJanela({ principal, segunda, voltar = 'Voltar' }: Acoes) {
  const { fechar } = useJanela();
  const botaoDeVoltar = (
    <Botao variante="discreto" larguraTotal onClick={fechar}>
      {voltar}
    </Botao>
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
