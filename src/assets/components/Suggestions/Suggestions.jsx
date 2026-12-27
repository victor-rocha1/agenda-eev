import Icon from '../Icon/Icon';

/** Lista que aparece enquanto a pessoa digita. Cada opção tem id, nome e, se quiser, uma linha de apoio. */
export default function Suggestions({ opcoes, icone, aoEscolher }) {
  if (opcoes.length === 0) return null;
  return (
    <ul
      aria-label="Sugestões"
      className="animate-entrar flex max-h-55 flex-col overflow-y-auto rounded-grupo border border-borda-controle bg-fundo-base p-1"
    >
      {opcoes.map((opcao) => (
        <li key={opcao.id}>
          <button
            type="button"
            onClick={() => aoEscolher(opcao)}
            className="flex min-h-11 w-full items-center gap-2 rounded-controle px-2.5 py-1.5 text-left tipo-corpo transition duration-200 hover:bg-fundo-elevado"
          >
            <Icon nome={icone} className="size-4 text-texto-secundario" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{opcao.nome}</span>
              {opcao.apoio && (
                <span className="truncate tipo-apoio text-texto-secundario">{opcao.apoio}</span>
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
