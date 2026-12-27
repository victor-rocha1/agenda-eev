import { Botao } from '../../componentes/Botao';
import { AcoesDaJanela, JanelaDeConfirmacao } from '../../componentes/JanelaDeConfirmacao';
import { useAcao } from '../../componentes/useAcao';
import type { Compromisso } from '../../compromissos/compromisso';
import { excluirCompromisso } from '../dados/fonte';

interface Props {
  compromisso: Compromisso;
  aoExcluir: () => void;
  aoPreferirCancelar: () => void;
  aoFechar: () => void;
}

export function JanelaDeExclusao({ compromisso, aoExcluir, aoPreferirCancelar, aoFechar }: Props) {
  const acao = useAcao('Não foi possível excluir. Confira a internet e tente de novo.');
  const jaCancelado = compromisso.status === 'cancelado';
  const excluir = async () => {
    if (await acao.executar(() => excluirCompromisso(compromisso.id))) aoExcluir();
  };
  return (
    <JanelaDeConfirmacao
      titulo={`Excluir ${compromisso.titulo}?`}
      texto="O compromisso, a escala e o repertório serão apagados. Essa ação não pode ser desfeita."
      destaque={
        jaCancelado
          ? undefined
          : 'Se o evento só não vai mais acontecer, cancele em vez de excluir.'
      }
      erro={acao.erro}
      aoFechar={aoFechar}
      acoes={
        <AcoesDaJanela
          principal={
            <Botao icone="lixeira" carregando={acao.executando} onClick={() => void excluir()}>
              Excluir definitivamente
            </Botao>
          }
          segunda={
            !jaCancelado && (
              <Botao variante="secundario" onClick={aoPreferirCancelar}>
                Cancelar evento
              </Botao>
            )
          }
        />
      }
    />
  );
}
