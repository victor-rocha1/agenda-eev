import type { DadosDoCompromisso } from '../../compromissos/compromisso';
import { useControladorDoFormulario } from '../controladores/useControladorDoFormulario';
import { criarCompromisso } from '../dados/fonte';
import type { Rascunho } from '../rascunho';
import { JanelaDoFormulario } from './JanelaDoFormulario';

interface Props {
  /** Vazio, com o dia do calendário ou com os dados de outro compromisso. */
  inicial: Rascunho;
  aoSalvar: (confirmacao: string) => void;
  aoFechar: () => void;
}

export function JanelaDeCadastro({ inicial, aoSalvar, aoFechar }: Props) {
  const controlador = useControladorDoFormulario({
    inicial,
    salvar: async (dados: DadosDoCompromisso) => {
      await criarCompromisso(dados);
      aoSalvar('Compromisso salvo.');
    },
  });
  return (
    <JanelaDoFormulario
      titulo="Novo compromisso"
      controlador={controlador}
      rotuloDeSalvar="Salvar compromisso"
      aoFechar={aoFechar}
    />
  );
}
