import { Botao } from '../../componentes/Botao';
import { AcoesDaJanela, JanelaDeConfirmacao } from '../../componentes/JanelaDeConfirmacao';

interface Props {
  erro: string | undefined;
  excluindo: boolean;
  aoExcluir: () => void;
  aoFechar: () => void;
}

export function JanelaDeExclusao({ erro, excluindo, aoExcluir, aoFechar }: Props) {
  return (
    <JanelaDeConfirmacao
      titulo="Excluir sua conta?"
      texto="Seu nome e seu e-mail saem do sistema, e você perde o acesso à Música e à Administração."
      destaque="Seu nome continua nas escalas antigas."
      erro={erro}
      aoFechar={aoFechar}
      acoes={
        <AcoesDaJanela
          principal={
            <Botao icone="lixeira" carregando={excluindo} onClick={aoExcluir}>
              Excluir minha conta
            </Botao>
          }
        />
      }
    />
  );
}
