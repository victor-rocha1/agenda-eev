/* A medida menor é para títulos que podem ser compridos, como o nome de um compromisso. */
const TAMANHOS = {
  padrao: ['tipo-cartaz-italico', 'tipo-cartaz', 'gap-x-2 lg:gap-x-5'],
  menor: ['tipo-cartaz-menor-italico', 'tipo-cartaz-menor', 'gap-x-2 lg:gap-x-3.5'],
};

/**
 * Título de toda página, com as duas letras da agenda e uma linha de apoio:
 * <Title leve="agenda" forte="Espírito em Verdade">Próximo: ...</Title>
 */
export default function Title({ leve, forte, tamanho = 'padrao', riscado = false, children }) {
  const [italico, cartaz, espaco] = TAMANHOS[tamanho];
  return (
    <>
      <h1 className={`flex max-w-full flex-wrap items-baseline justify-center ${espaco}`}>
        <span className={italico}>{leve}</span>{' '}
        <span className={`min-w-0 break-words ${cartaz} ${riscado ? 'line-through' : ''}`}>
          {forte}
        </span>
      </h1>
      <p className="tipo-apoio text-topo-apoio lg:text-base/6">{children}</p>
    </>
  );
}
