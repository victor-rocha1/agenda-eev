import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Icone } from './Icone';

const DURACAO = 5_000;

/** Guarda a última confirmação. "vez" faz a mesma frase aparecer de novo. */
export function useMensagem() {
  const [mensagem, setMensagem] = useState({ texto: '', vez: 0 });
  const avisar = useCallback(
    (texto: string) => setMensagem(({ vez }) => ({ texto, vez: vez + 1 })),
    [],
  );
  return { mensagem, avisar };
}

/** Confirmação que desce no alto da tela e some sozinha. */
export function MensagemRapida({ texto, vez = 0 }: { texto: string; vez?: number }) {
  return (
    // A região existe antes da mensagem para o leitor de tela anunciar quando ela chega.
    <div role="status" className="pointer-events-none fixed inset-x-5 top-5 z-10 lg:top-8">
      {texto && <Mensagem key={vez}>{texto}</Mensagem>}
    </div>
  );
}

function Mensagem({ children }: { children: ReactNode }) {
  const [acabou, setAcabou] = useState(false);
  useEffect(() => {
    const relogio = setTimeout(() => setAcabou(true), DURACAO);
    return () => clearTimeout(relogio);
  }, []);
  if (acabou) return null;
  return (
    <p className="animate-descer mx-auto flex w-fit items-center gap-2.5 rounded-grupo bg-texto-principal py-3.5 pr-4.5 pl-4 tipo-rotulo text-texto-invertido">
      <Icone nome="check" className="size-5" />
      {children}
    </p>
  );
}
