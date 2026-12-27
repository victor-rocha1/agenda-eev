/**
 * Tabela feita de grades. "medidas" são as classes das colunas, iguais no cabeçalho e nas linhas. Não
 * é a tabela do navegador porque ela não segura um link do tamanho da linha em todos eles.
 */
export default function Table({ nome, medidas, className = '', cabecalho, children }) {
  return (
    <div
      role="table"
      aria-label={nome}
      className={`animate-entrar overflow-hidden rounded-card border border-borda-sutil bg-fundo-superficie ${className}`}
    >
      <div
        role="row"
        className={`grid items-center bg-fundo-elevado text-texto-secundario ${medidas}`}
      >
        {cabecalho}
      </div>
      {children}
    </div>
  );
}

/** Nome da coluna. "escondido" fica só para o leitor de tela, como o da coluna de um botão. */
export function Heading({ escondido = false, className = '', children }) {
  return (
    <span role="columnheader" className={escondido ? 'sr-only' : className}>
      {children}
    </span>
  );
}

export function Row({ medidas, className = '', children }) {
  return (
    <div
      role="row"
      className={`grid items-center border-t border-borda-sutil ${medidas} ${className}`}
    >
      {children}
    </div>
  );
}

export function Cell({ className = '', children }) {
  return (
    <div role="cell" className={`min-w-0 break-words ${className}`}>
      {children}
    </div>
  );
}
