import type { RefObject } from 'react';

interface Props {
  texto: string;
  ref: RefObject<HTMLDivElement | null>;
}

/** Mostra o texto como ele vai para o WhatsApp. */
export function PreviaDoTexto({ texto, ref }: Props) {
  return (
    <div
      ref={ref}
      role="region"
      aria-label="Prévia do texto"
      tabIndex={-1}
      className="rounded-grupo border border-borda-sutil bg-fundo-base p-4 tipo-apoio break-words whitespace-pre-wrap select-text"
    >
      {texto}
    </div>
  );
}
