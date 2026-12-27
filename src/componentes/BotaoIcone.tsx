import { atributosDeAcao, type AtributosDeBotao } from './acao';
import { Girando } from './Girando';
import { Icone } from './Icone';
import type { NomeDoIcone } from './tracos';

interface Props extends AtributosDeBotao {
  /** O que o botão faz. É o texto que o leitor de tela lê. */
  rotulo: string;
  icone: NomeDoIcone;
  carregando?: boolean;
}

export function BotaoIcone({ rotulo, icone, carregando = false, ...atributos }: Props) {
  const tamanho = 'size-4 lg:size-4.5';
  return (
    <button
      {...atributosDeAcao({ ...atributos, carregando })}
      aria-label={rotulo}
      className="toque inline-flex size-9 shrink-0 items-center justify-center rounded-controle text-texto-principal transition duration-200 not-disabled:not-aria-busy:active:scale-90 enabled:hover:bg-fundo-elevado disabled:cursor-not-allowed disabled:text-borda-controle aria-busy:cursor-progress lg:size-11"
    >
      {carregando ? <Girando className={tamanho} /> : <Icone nome={icone} className={tamanho} />}
    </button>
  );
}
