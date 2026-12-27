import { useState } from 'react';
import { useMatch } from 'react-router';
import { useFecharJanela } from '../../componentes/LinkDeJanela';
import { ENDERECOS } from '../../enderecos';
import { futuros, proximo } from '../regras';
import { useAgenda } from './useAgenda';
import { useAgora } from './useAgora';

export type Visualizacao = 'lista' | 'calendario';

/** Estado e ações da página da agenda. As seções só mostram o que recebem daqui. */
export function useControladorDaAgenda() {
  const { situacao, compromissos, tentarDeNovo } = useAgenda();
  const agora = useAgora();
  const [visualizacao, mudarVisualizacao] = useState<Visualizacao>('lista');
  const [resumoAberto, setResumoAberto] = useState(false);
  const idAberto = useMatch(ENDERECOS.compromisso)?.params.id;
  const fecharDetalhe = useFecharJanela(ENDERECOS.agenda);

  const emOrdem = futuros(compromissos, agora);
  const aberto = compromissos.find(({ id }) => id === idAberto);

  return {
    situacao,
    tentarDeNovo,
    agora,
    compromissos,
    futuros: emOrdem,
    proximo: proximo(emOrdem),
    visualizacao,
    mudarVisualizacao,
    detalhe: {
      compromisso: aberto,
      naoEncontrado: situacao === 'pronta' && idAberto !== undefined && !aberto,
      fechar: fecharDetalhe,
    },
    resumo: {
      aberto: resumoAberto,
      abrir: () => setResumoAberto(true),
      fechar: () => setResumoAberto(false),
    },
  };
}
