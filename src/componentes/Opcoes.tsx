interface Opcao<T extends string> {
  valor: T;
  rotulo: string;
  desligada?: boolean;
}

interface Props<T extends string> {
  /** Nome do grupo para o leitor de tela. */
  rotulo: string;
  opcoes: readonly Opcao<T>[];
  valor: T;
  aoMudar: (valor: T) => void;
  /** No computador, o grupo ocupa só o próprio tamanho, a não ser dentro de uma janela. */
  larguraTotal?: boolean;
}

export function Opcoes<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  larguraTotal = false,
}: Props<T>) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className={`flex gap-0.5 rounded-grupo border border-borda-sutil bg-fundo-superficie p-1 ${larguraTotal ? '' : 'lg:w-fit'}`}
    >
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          disabled={opcao.desligada}
          aria-pressed={opcao.valor === valor}
          onClick={() => aoMudar(opcao.valor)}
          className={`toque flex h-9 flex-1 items-center justify-center rounded-controle px-2.5 tipo-rotulo text-texto-secundario transition duration-200 enabled:active:scale-97 enabled:not-aria-pressed:hover:text-texto-principal disabled:cursor-not-allowed disabled:text-borda-controle aria-pressed:bg-selecao-fundo aria-pressed:text-selecao-texto lg:h-11 lg:px-3.5 ${larguraTotal ? '' : 'lg:flex-none'}`}
        >
          {opcao.rotulo}
        </button>
      ))}
    </div>
  );
}
