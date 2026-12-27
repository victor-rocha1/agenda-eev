import { useCallback, useState } from 'react';
import { useMatch, useSearchParams } from 'react-router';
import { rascunhoVazio } from '../../administracao/rascunho';
import { useLeitura } from '../../banco/useLeitura';
import { useFecharJanela } from '../../componentes/LinkDeJanela';
import { useMensagem } from '../../componentes/MensagemRapida';
import { futuros, proximo } from '../../compromissos/regras';
import { useAgora } from '../../datas/useAgora';
import { ENDERECOS } from '../../enderecos';
import { usePodeAbrir } from '../../sessao/sessao';
import { lerAgendaPublica, lerQuaisExigemPreparo } from '../dados/fonte';

export type Visualizacao = 'lista' | 'calendario';

/** Estado e ações da página da agenda. As seções só mostram o que recebem daqui. */
export function useControladorDaAgenda() {
  const agora = useAgora();
  const ehDaEquipe = usePodeAbrir('musica');
  const { leitura, atualizar, tentarDeNovo } = useLeitura(
    useCallback(() => lerAgenda(ehDaEquipe), [ehDaEquipe]),
  );
  const [visualizacao, mudarVisualizacao] = useState<Visualizacao>('lista');
  const [resumoAberto, setResumoAberto] = useState(false);
  const idAberto = useMatch(ENDERECOS.compromisso)?.params.id;
  const cadastroAberto = useMatch(ENDERECOS.novoNaAgenda) !== null;
  const podeCadastrar = usePodeAbrir('admin');
  const [busca] = useSearchParams();
  const { mensagem, avisar } = useMensagem();
  const fecharJanela = useFecharJanela(ENDERECOS.agenda);

  const compromissos = leitura.dados ?? [];
  const emOrdem = futuros(compromissos, agora);
  const aberto = compromissos.find(({ id }) => id === idAberto);

  return {
    leitura,
    tentarDeNovo,
    agora,
    compromissos,
    futuros: emOrdem,
    proximo: proximo(emOrdem),
    visualizacao,
    mudarVisualizacao,
    fecharJanela,
    podeCadastrar,
    /** Abre com o dia tocado no calendário. */
    cadastro:
      cadastroAberto && podeCadastrar ? { inicial: rascunhoVazio(busca.get('dia') ?? '') } : null,
    aoSalvar: (confirmacao: string) => {
      atualizar();
      avisar(confirmacao);
    },
    mensagem,
    detalhe: {
      compromisso: aberto,
      naoEncontrado: leitura.situacao === 'pronta' && idAberto !== undefined && !aberto,
    },
    resumo: {
      aberto: resumoAberto,
      abrir: () => setResumoAberto(true),
      fechar: () => setResumoAberto(false),
    },
  };
}

/** A equipe também vê quem exige preparo. O público nunca recebe essa informação. */
async function lerAgenda(ehDaEquipe: boolean) {
  const semPreparo: string[] = [];
  const [publicos, comPreparo] = await Promise.all([
    lerAgendaPublica(),
    ehDaEquipe ? lerQuaisExigemPreparo() : semPreparo,
  ]);
  return publicos.map((compromisso) => ({
    ...compromisso,
    exige_preparo: comPreparo.includes(compromisso.id),
  }));
}
