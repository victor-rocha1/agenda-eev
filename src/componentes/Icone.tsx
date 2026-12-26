import { TRACOS, type NomeDoIcone } from './tracos';

interface Props {
  nome: NomeDoIcone;
  /** Tamanho em classes do Tailwind, como "size-4". */
  className?: string;
}

/** Ícone decorativo, com o mesmo traço em todos os tamanhos. O nome da ação fica sempre no texto ou no rótulo do botão. */
export function Icone({ nome, className = 'size-4' }: Props) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path
        d={TRACOS[nome]}
        stroke="currentColor"
        strokeWidth="1.66667"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
