import { useCallback, useEffect, useState } from 'react';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';

/** Ocupa o lugar do conteúdo quando não há nada para mostrar ou quando algo falhou. */
export default function Message({ children, aoTentarDeNovo }) {
  return (
    <div
      role={aoTentarDeNovo ? 'alert' : undefined}
      className={`animate-entrar flex flex-col items-center gap-5 rounded-card border border-borda-sutil bg-fundo-superficie px-6 py-8 text-center ${aoTentarDeNovo ? '' : 'text-texto-secundario'}`}
    >
      <p>{children}</p>
      {aoTentarDeNovo && (
        <Button variante="secundario" onClick={aoTentarDeNovo}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}

/** Erro de uma ação ou de um campo. O leitor de tela anuncia na hora. */
export function ErrorText({ children }) {
  return (
    <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
      {children}
    </p>
  );
}

const DURACAO = 5_000;

/** Guarda a última confirmação. "vez" faz a mesma frase aparecer de novo. */
export function useToast() {
  const [mensagem, setMensagem] = useState({ texto: '', vez: 0 });
  const avisar = useCallback((texto) => setMensagem(({ vez }) => ({ texto, vez: vez + 1 })), []);
  return { mensagem, avisar };
}

/** Confirmação que desce no alto da tela e some sozinha. */
export function Toast({ texto, vez = 0 }) {
  return (
    // A região existe antes da mensagem para o leitor de tela anunciar quando ela chega.
    <div role="status" className="pointer-events-none fixed inset-x-5 top-5 z-10 lg:top-8">
      {texto && <ToastText key={vez}>{texto}</ToastText>}
    </div>
  );
}

function ToastText({ children }) {
  const [acabou, setAcabou] = useState(false);
  useEffect(() => {
    const relogio = setTimeout(() => setAcabou(true), DURACAO);
    return () => clearTimeout(relogio);
  }, []);
  if (acabou) return null;
  return (
    <p className="animate-descer mx-auto flex w-fit items-center gap-2.5 rounded-grupo bg-texto-principal py-3.5 pr-4.5 pl-4 tipo-rotulo text-texto-invertido">
      <Icon nome="check" className="size-5" />
      {children}
    </p>
  );
}
