import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Botao } from '../../componentes/Botao';
import { BotaoIcone } from '../../componentes/BotaoIcone';
import { Janela, useJanela } from '../../componentes/Janela';
import { NomeDoBloco } from '../componentes/NomeDoBloco';
import {
  chamarMusica,
  moverBloco,
  moverMusica,
  type BlocoNaTela,
  type Sentido,
} from '../repertorio';

interface Props {
  blocos: readonly BlocoNaTela[];
  aoMudar: (blocos: BlocoNaTela[]) => void;
  aoFechar: () => void;
}

export function JanelaDeReordenar({ blocos, aoMudar, aoFechar }: Props) {
  const lista = useRef<HTMLDivElement>(null);
  const [ultimo, setUltimo] = useState<{ id: string; sentido: Sentido }>();
  const naTela = blocos.filter((bloco) => !bloco.pulado);

  // Ao trocar de lugar o botão pode perder o foco. Na ponta da lista ele desliga, e o foco vai para
  // o outro sentido.
  useEffect(() => {
    if (!ultimo) return;
    const botoes = [
      ...(lista.current?.querySelectorAll<HTMLButtonElement>(`[data-item="${ultimo.id}"] button`) ??
        []),
    ];
    const usado = botoes[ultimo.sentido === 'subir' ? 0 : 1];
    (usado?.disabled ? botoes.find((botao) => !botao.disabled) : usado)?.focus();
  }, [ultimo]);

  const mover = (id: string, sentido: Sentido, novos: BlocoNaTela[]) => {
    aoMudar(novos);
    setUltimo({ id, sentido });
  };

  return (
    <Janela titulo="Reordenar repertório" aoFechar={aoFechar}>
      <p className="text-texto-secundario">
        Use as setas para mudar a ordem. O texto copiado segue a mesma ordem.
      </p>
      <div ref={lista} className="flex flex-col gap-2">
        {naTela.map((bloco, posicao) => (
          <section
            key={bloco.id}
            aria-label={bloco.nome}
            className="flex flex-col rounded-card border border-borda-sutil bg-fundo-superficie px-3 py-2"
          >
            <Linha
              id={bloco.id}
              nome={bloco.nome}
              posicao={posicao}
              total={naTela.length}
              aoMover={(sentido) => mover(bloco.id, sentido, moverBloco(blocos, bloco.id, sentido))}
            >
              <NomeDoBloco bloco={bloco} />
            </Linha>
            {bloco.musicas.map((musica, lugar) => (
              <Linha
                key={musica.id}
                id={musica.id}
                nome={chamarMusica(musica)}
                posicao={lugar}
                total={bloco.musicas.length}
                aoMover={(sentido) =>
                  mover(musica.id, sentido, moverMusica(blocos, bloco.id, musica.id, sentido))
                }
              >
                <span className="truncate tipo-apoio">{chamarMusica(musica)}</span>
              </Linha>
            ))}
          </section>
        ))}
      </div>
      <Pronto />
    </Janela>
  );
}

function Pronto() {
  const { fechar } = useJanela();
  return (
    <Botao larguraTotal onClick={fechar}>
      Pronto
    </Botao>
  );
}

interface PropsDaLinha {
  id: string;
  nome: string;
  posicao: number;
  total: number;
  aoMover: (sentido: Sentido) => void;
  children: ReactNode;
}

function Linha({ id, nome, posicao, total, aoMover, children }: PropsDaLinha) {
  return (
    <div data-item={id} className="flex items-center gap-2">
      <div className="flex min-w-0 flex-1">{children}</div>
      <BotaoIcone
        icone="cima"
        rotulo={`Subir ${nome}`}
        disabled={posicao === 0}
        onClick={() => aoMover('subir')}
      />
      <BotaoIcone
        icone="baixo"
        rotulo={`Descer ${nome}`}
        disabled={posicao === total - 1}
        onClick={() => aoMover('descer')}
      />
    </div>
  );
}
