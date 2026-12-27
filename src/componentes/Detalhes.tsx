import type { ReactNode } from 'react';
import { Icone } from './Icone';
import type { NomeDoIcone } from './tracos';

export function ListaDeDados({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}

export function Dado({ icone, children }: { icone: NomeDoIcone; children: ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <Icone nome={icone} className="mt-0.5 size-5 text-texto-secundario" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

/** Título e texto. Some por inteiro quando não há texto. */
export function BlocoDeTexto({ titulo, texto }: { titulo: string; texto: string | null }) {
  if (!texto?.trim()) return null;
  return (
    <div className="flex flex-col gap-1">
      <h3 className="tipo-rotulo">{titulo}</h3>
      <p className="break-words whitespace-pre-line text-texto-secundario">{texto}</p>
    </div>
  );
}
