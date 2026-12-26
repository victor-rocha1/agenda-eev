/** Sinal de carregando. Entra no lugar do ícone e usa a cor do texto. */
export function Girando({ className = 'size-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}
