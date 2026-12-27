import { useRef } from 'react';
import { Botao } from '../../componentes/Botao';
import { Janela } from '../../componentes/Janela';
import { AcoesDaJanela, JanelaDeConfirmacao } from '../../componentes/JanelaDeConfirmacao';
import { BotaoDeCopiar } from '../../whatsapp/BotaoDeCopiar';
import { PreviaDoTexto } from '../../whatsapp/PreviaDoTexto';
import { useCopia } from '../../whatsapp/useCopia';

export function JanelaDaCopia({ texto, aoFechar }: { texto: string; aoFechar: () => void }) {
  const previa = useRef<HTMLDivElement>(null);
  const copia = useCopia(texto, previa);
  return (
    <Janela titulo="Escala e repertório" aoFechar={aoFechar}>
      <p className="tipo-apoio text-texto-secundario">
        Confira o texto, copie e cole no grupo. Nada é enviado automaticamente.
      </p>
      <PreviaDoTexto texto={texto} ref={previa} />
      <BotaoDeCopiar variante="principal" copia={copia}>
        Copiar texto
      </BotaoDeCopiar>
    </Janela>
  );
}

interface PropsDeSalvar {
  salvando: boolean;
  aoSalvar: () => void;
  aoFechar: () => void;
}

/** O texto copiado precisa ser igual ao que a equipe vê no site. */
export function JanelaDeSalvarAntes({ salvando, aoSalvar, aoFechar }: PropsDeSalvar) {
  return (
    <JanelaDeConfirmacao
      titulo="Salvar antes de copiar?"
      texto="Você mudou a escala ou o repertório. Salve para copiar o texto atualizado."
      aoFechar={aoFechar}
      acoes={
        <AcoesDaJanela
          principal={
            <Botao carregando={salvando} onClick={aoSalvar}>
              Salvar e copiar
            </Botao>
          }
        />
      }
    />
  );
}
