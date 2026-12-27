import { Botao } from '../../componentes/Botao';
import { AcoesDaJanela, JanelaDeConfirmacao } from '../../componentes/JanelaDeConfirmacao';
import { formatarMomento } from '../../datas/brasilia';
import type { ControladorDoRepertorio } from '../controladores/useControladorDoRepertorio';

interface Props {
  conflito: NonNullable<ControladorDoRepertorio['conflito']>;
  salvando: boolean;
}

/** Tela 38: outra pessoa salvou enquanto esta editava. */
export function JanelaDoConflito({ conflito, salvando }: Props) {
  const { salvo_por, salvo_em } = conflito;
  const quando = salvo_em ? ` ${formatarMomento(salvo_em)}` : '';
  return (
    <JanelaDeConfirmacao
      titulo="Outra pessoa salvou antes"
      texto={`${salvo_por ?? 'Outra pessoa'} salvou este repertório${quando}, enquanto você editava.`}
      destaque="Nada foi sobrescrito. Escolha qual versão fica."
      erro={conflito.erro}
      aoFechar={conflito.fechar}
      acoes={
        <AcoesDaJanela
          principal={
            <Botao carregando={conflito.abrindo} onClick={() => void conflito.verOutraVersao()}>
              {salvo_por ? `Ver a versão de ${salvo_por}` : 'Ver a outra versão'}
            </Botao>
          }
          segunda={
            <Botao
              variante="secundario"
              carregando={salvando}
              onClick={() => void conflito.usarMinhaVersao()}
            >
              Usar a minha versão
            </Botao>
          }
        />
      }
    />
  );
}
