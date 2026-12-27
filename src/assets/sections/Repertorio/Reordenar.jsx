import { useEffect, useRef, useState } from 'react';
import Button, { IconButton } from '../../components/Button/Button';
import Modal, { useModal } from '../../components/Modal/Modal';
import { NomeDoBloco } from './Repertorio';
import { chamarMusica, moverBloco, moverMusica } from '../../../utils/repertorio';

export default function Reordenar({ blocos, aoMudar, aoFechar }) {
  const lista = useRef(null);
  const [ultimo, setUltimo] = useState();
  const naTela = blocos.filter((bloco) => !bloco.pulado);

  // Ao trocar de lugar o botão pode perder o foco. Na ponta da lista ele desliga, e o foco vai para
  // o outro sentido.
  useEffect(() => {
    if (!ultimo) return;
    const botoes = [
      ...(lista.current?.querySelectorAll(`[data-item="${ultimo.id}"] button`) ?? []),
    ];
    const usado = botoes[ultimo.sentido === 'subir' ? 0 : 1];
    (usado?.disabled ? botoes.find((botao) => !botao.disabled) : usado)?.focus();
  }, [ultimo]);

  const mover = (id, sentido, novos) => {
    aoMudar(novos);
    setUltimo({ id, sentido });
  };

  return (
    <Modal titulo="Reordenar repertório" aoFechar={aoFechar}>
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
    </Modal>
  );
}

function Pronto() {
  const { fechar } = useModal();
  return (
    <Button larguraTotal onClick={fechar}>
      Pronto
    </Button>
  );
}

function Linha({ id, nome, posicao, total, aoMover, children }) {
  return (
    <div data-item={id} className="flex items-center gap-2">
      <div className="flex min-w-0 flex-1">{children}</div>
      <IconButton
        icone="cima"
        rotulo={`Subir ${nome}`}
        disabled={posicao === 0}
        onClick={() => aoMover('subir')}
      />
      <IconButton
        icone="baixo"
        rotulo={`Descer ${nome}`}
        disabled={posicao === total - 1}
        onClick={() => aoMover('descer')}
      />
    </div>
  );
}
