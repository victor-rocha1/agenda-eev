import { Botao } from '../../componentes/Botao';
import { AcoesDaJanela, JanelaDeConfirmacao } from '../../componentes/JanelaDeConfirmacao';
import { MODELOS, type Modelo } from '../repertorio';

interface Props {
  modelo: Modelo;
  aoTrocar: () => void;
  aoFechar: () => void;
}

export function JanelaDaTroca({ modelo, aoTrocar, aoFechar }: Props) {
  return (
    <JanelaDeConfirmacao
      titulo={`Trocar para ${MODELOS[modelo].rotulo}?`}
      texto="As músicas já preenchidas não se perdem. Elas vão para blocos extras, no fim do repertório."
      aoFechar={aoFechar}
      acoes={<AcoesDaJanela principal={<Botao onClick={aoTrocar}>Trocar modelo</Botao>} />}
    />
  );
}
