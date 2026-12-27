import { Botao } from './Botao';
import { AcoesDaJanela, JanelaDeConfirmacao } from './JanelaDeConfirmacao';
import type { MudancasNaoSalvas } from './useMudancasNaoSalvas';

interface Props {
  /** "Você mudou a escala ou o repertório." */
  oQueMudou: string;
  mudancas: MudancasNaoSalvas;
  salvando: boolean;
  /** Salva e diz se deu certo. Se não deu, a pessoa continua na tela. */
  aoSalvar: () => Promise<boolean>;
}

/** Tela 37: pergunta antes de perder o que a pessoa mudou. */
export function JanelaDeSaida({ oQueMudou, mudancas, salvando, aoSalvar }: Props) {
  if (!mudancas.perguntando) return null;
  const salvarESair = async () => {
    if (await aoSalvar()) mudancas.sair();
    else mudancas.ficar();
  };
  return (
    <JanelaDeConfirmacao
      titulo="Sair sem salvar?"
      texto={`${oQueMudou} Se sair agora, essas mudanças se perdem.`}
      aoFechar={mudancas.ficar}
      acoes={
        <AcoesDaJanela
          principal={
            <Botao carregando={salvando} onClick={() => void salvarESair()}>
              Salvar e sair
            </Botao>
          }
          segunda={
            <Botao variante="secundario" onClick={mudancas.sair}>
              Sair sem salvar
            </Botao>
          }
          voltar="Continuar editando"
        />
      }
    />
  );
}
