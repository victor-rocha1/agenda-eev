import { useState } from 'react';
import { Botao } from '../../componentes/Botao';
import { Campo } from '../../componentes/Campo';
import { AcoesDaJanela, JanelaDeConfirmacao } from '../../componentes/JanelaDeConfirmacao';
import { useAcao } from '../../componentes/useAcao';
import type { Compromisso } from '../../compromissos/compromisso';
import { cancelarCompromisso } from '../dados/fonte';

interface Props {
  compromisso: Compromisso;
  aoCancelar: () => void;
  aoFechar: () => void;
}

export function JanelaDeCancelamento({ compromisso, aoCancelar, aoFechar }: Props) {
  const [motivo, setMotivo] = useState('');
  const acao = useAcao('Não foi possível cancelar. Confira a internet e tente de novo.');
  const cancelar = async () => {
    const pronto = await acao.executar(() =>
      cancelarCompromisso(compromisso.id, motivo.trim() || null),
    );
    if (pronto) aoCancelar();
  };
  return (
    <JanelaDeConfirmacao
      titulo={`Cancelar ${compromisso.titulo}?`}
      texto="O compromisso continua na agenda, riscado e com a marca [CANCELADO]. Escala e repertório ficam guardados."
      destaque="O motivo aparece para todos que abrirem o compromisso."
      erro={acao.erro}
      aoFechar={aoFechar}
      acoes={
        <AcoesDaJanela
          principal={
            <Botao icone="cancelar" carregando={acao.executando} onClick={() => void cancelar()}>
              Cancelar evento
            </Botao>
          }
        />
      }
    >
      <Campo
        rotulo="Motivo (opcional)"
        value={motivo}
        onChange={(evento) => setMotivo(evento.target.value)}
      />
    </JanelaDeConfirmacao>
  );
}
