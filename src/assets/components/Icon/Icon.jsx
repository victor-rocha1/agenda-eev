import { TRACOS } from './icons';

/** Ícone decorativo, com o mesmo traço em todos os tamanhos. O nome da ação fica sempre no texto ou no rótulo do botão. */
export default function Icon({ nome, className = 'size-4' }) {
  // O local usa o emoji do próprio aparelho.
  if (nome === 'local') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true" className={`shrink-0 ${className}`}>
        <text x="10" y="16" fontSize="17" textAnchor="middle">
          📍
        </text>
      </svg>
    );
  }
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

/** Sinal de carregando. Entra no lugar do ícone e usa a cor do texto. */
export function Spinner({ className = 'size-4' }) {
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}
