import { Link } from 'react-router';
import { atributosDeAcao, type AtributosDeBotao } from './acao';
import { NOVA_ABA } from './Botao';
import { Girando } from './Girando';
import { Icone } from './Icone';
import type { NomeDoIcone } from './tracos';

interface Props extends AtributosDeBotao {
  /** O que o botão faz. É o texto que o leitor de tela lê. */
  rotulo: string;
  icone: NomeDoIcone;
  carregando?: boolean;
}

const TAMANHO = 'size-4 lg:size-4.5';
const APARENCIA =
  'toque inline-flex size-9 shrink-0 items-center justify-center rounded-controle text-texto-principal transition duration-200 lg:size-11';

export function BotaoIcone({ rotulo, icone, carregando = false, ...atributos }: Props) {
  return (
    <button
      {...atributosDeAcao({ ...atributos, carregando })}
      aria-label={rotulo}
      className={`${APARENCIA} not-disabled:not-aria-busy:active:scale-90 enabled:hover:bg-fundo-elevado disabled:cursor-not-allowed disabled:text-borda-controle aria-busy:cursor-progress`}
    >
      {carregando ? <Girando className={TAMANHO} /> : <Icone nome={icone} className={TAMANHO} />}
    </button>
  );
}

/** Abre um link de fora em outra aba. */
export function LinkIcone({
  rotulo,
  icone,
  para,
}: Pick<Props, 'rotulo' | 'icone'> & { para: string }) {
  return (
    <Link
      to={para}
      {...NOVA_ABA}
      aria-label={rotulo}
      className={`${APARENCIA} hover:bg-fundo-elevado active:scale-90`}
    >
      <Icone nome={icone} className={TAMANHO} />
    </Link>
  );
}
