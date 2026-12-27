import { useEffect, useState, type ReactNode } from 'react';
import { Icone } from './Icone';

const DURACAO = 5_000;

/** Confirmação que desce no alto da tela e some sozinha. */
export function MensagemRapida({ visivel, children }: { visivel: boolean; children: ReactNode }) {
  return (
    // A região existe antes da mensagem para o leitor de tela anunciar quando ela chega.
    <div role="status" className="pointer-events-none fixed inset-x-5 top-5 z-10 lg:top-8">
      {visivel && <Mensagem>{children}</Mensagem>}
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
