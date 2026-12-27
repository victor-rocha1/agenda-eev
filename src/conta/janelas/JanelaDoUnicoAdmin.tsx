import { Botao } from '../../componentes/Botao';
import { JanelaDeConfirmacao } from '../../componentes/JanelaDeConfirmacao';

/** O banco recusou, porque a agenda ficaria sem ninguém para cuidar dela. */
export function JanelaDoUnicoAdmin({ aoFechar }: { aoFechar: () => void }) {
  return (
    <JanelaDeConfirmacao
      titulo="Você é o único admin"
      texto="Antes de excluir sua conta, marque outra pessoa como admin no banco de dados."
      destaque="Sem um admin, ninguém consegue cadastrar compromissos."
      aoFechar={aoFechar}
      acoes={
        <Botao variante="secundario" larguraTotal onClick={aoFechar}>
          Voltar
        </Botao>
      }
    />
  );
}
