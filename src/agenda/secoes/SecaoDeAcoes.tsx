import { Botao } from '../../componentes/Botao';
import { Opcoes } from '../../componentes/Opcoes';
import type { Visualizacao } from '../controladores/useControladorDaAgenda';

const VISUALIZACOES = [
  { valor: 'lista', rotulo: 'Lista' },
  { valor: 'calendario', rotulo: 'Calendário' },
] as const;

interface Props {
  visualizacao: Visualizacao;
  aoMudarVisualizacao: (nova: Visualizacao) => void;
  aoAbrirResumo: () => void;
  resumoDesligado: boolean;
}

export function SecaoDeAcoes({
  visualizacao,
  aoMudarVisualizacao,
  aoAbrirResumo,
  resumoDesligado,
}: Props) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <Opcoes
        rotulo="Visualização"
        opcoes={VISUALIZACOES}
        valor={visualizacao}
        aoMudar={aoMudarVisualizacao}
      />
      <Botao
        variante="secundario"
        icone="copiar"
        disabled={resumoDesligado}
        onClick={aoAbrirResumo}
      >
        Copiar resumo para WhatsApp
      </Botao>
    </div>
  );
}
