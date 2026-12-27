import { useCallback, useState } from 'react';
import { useMatch, useSearchParams } from 'react-router';
import { useToast } from '../assets/components/Message/Message';
import { useCloseModal } from '../assets/components/Modal/Modal';
import { lerTextos } from '../data/cadastros';
import { lerAgendaPublica, lerOpcoesDoCadastro, lerQuaisExigemPreparo } from '../data/compromissos';
import { usePode } from '../data/sessao';
import { TEXTOS, tagsParaEscolher } from '../utils/cadastros';
import { futuros, proximo } from '../utils/compromissos';
import { ENDERECOS } from '../utils/enderecos';
import { rascunhoVazio } from '../utils/formulario';
import { useAgora, useLeitura } from '../utils/hooks';

/** Estado e ações da página da agenda. As seções só mostram o que recebem daqui. */
export default function useAgenda() {
  const agora = useAgora();
  const ehDaEquipe = usePode('ver_musica');
  const podeCadastrar = usePode('cadastrar_compromissos');
  const veInternos = usePode('ver_internos');
  const { leitura, atualizar, tentarDeNovo } = useLeitura(
    // O banco responde de acordo com o que a pessoa pode ver, então entrar ou sair busca de novo.
    useCallback(
      () => lerAgenda(ehDaEquipe, podeCadastrar, veInternos),
      [ehDaEquipe, podeCadastrar, veInternos],
    ),
  );
  const [visualizacao, mudarVisualizacao] = useState('lista');
  const [resumoAberto, setResumoAberto] = useState(false);
  const idAberto = useMatch(ENDERECOS.compromisso)?.params.id;
  const cadastroAberto = useMatch(ENDERECOS.novoNaAgenda) !== null;
  const [busca] = useSearchParams();
  const { mensagem, avisar } = useToast();
  const fecharJanela = useCloseModal(ENDERECOS.agenda);

  const { compromissos = [], textos = TEXTOS, opcoes } = leitura.dados ?? {};
  const emOrdem = futuros(compromissos, agora);
  const aberto = compromissos.find(({ id }) => id === idAberto);

  return {
    leitura,
    tentarDeNovo,
    agora,
    textos,
    compromissos,
    futuros: emOrdem,
    proximo: proximo(emOrdem),
    visualizacao,
    mudarVisualizacao,
    fecharJanela,
    podeCadastrar,
    /** Abre com o dia tocado no calendário. */
    cadastro:
      cadastroAberto && opcoes
        ? {
            inicial: rascunhoVazio(tagsParaEscolher(opcoes.tags)[0], busca.get('dia') ?? ''),
            opcoes,
          }
        : null,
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

/**
 * A equipe também vê quem exige preparo, e quem cadastra recebe as tags e os endereços. O público
 * nunca recebe isso.
 */
async function lerAgenda(ehDaEquipe, podeCadastrar) {
  const [publicos, textos, comPreparo, opcoes] = await Promise.all([
    lerAgendaPublica(),
    lerTextos(),
    ehDaEquipe ? lerQuaisExigemPreparo() : [],
    podeCadastrar ? lerOpcoesDoCadastro() : null,
  ]);
  return {
    textos,
    opcoes,
    compromissos: publicos.map((compromisso) => ({
      ...compromisso,
      exige_preparo: comPreparo.includes(compromisso.id),
    })),
  };
}
