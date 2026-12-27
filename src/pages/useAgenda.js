import { useCallback, useState } from 'react';
import { useMatch, useSearchParams } from 'react-router';
import { useToast } from '../assets/components/Message/Message';
import { useCloseModal } from '../assets/components/Modal/Modal';
import { lerAgendaPublica, lerQuaisExigemPreparo } from '../data/compromissos';
import { usePode } from '../data/sessao';
import { futuros, proximo } from '../utils/compromissos';
import { ENDERECOS } from '../utils/enderecos';
import { rascunhoVazio } from '../utils/formulario';
import { useAgora, useLeitura } from '../utils/hooks';

/** Estado e ações da página da agenda. As seções só mostram o que recebem daqui. */
export default function useAgenda() {
  const agora = useAgora();
  const ehDaEquipe = usePode('ver_musica');
  const { leitura, atualizar, tentarDeNovo } = useLeitura(
    useCallback(() => lerAgenda(ehDaEquipe), [ehDaEquipe]),
  );
  const [visualizacao, mudarVisualizacao] = useState('lista');
  const [resumoAberto, setResumoAberto] = useState(false);
  const idAberto = useMatch(ENDERECOS.compromisso)?.params.id;
  const cadastroAberto = useMatch(ENDERECOS.novoNaAgenda) !== null;
  const podeCadastrar = usePode('cadastrar_compromissos');
  const [busca] = useSearchParams();
  const { mensagem, avisar } = useToast();
  const fecharJanela = useCloseModal(ENDERECOS.agenda);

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
    aoSalvar: (confirmacao) => {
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
async function lerAgenda(ehDaEquipe) {
  const semPreparo = [];
  const [publicos, comPreparo] = await Promise.all([
    lerAgendaPublica(),
    ehDaEquipe ? lerQuaisExigemPreparo() : semPreparo,
  ]);
  return publicos.map((compromisso) => ({
    ...compromisso,
    exige_preparo: comPreparo.includes(compromisso.id),
  }));
}
