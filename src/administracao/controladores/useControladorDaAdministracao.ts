import { useState } from 'react';
import { useMatch, useSearchParams } from 'react-router';
import { lerAgendaPublica } from '../../agenda/dados/fonte';
import { useLeitura } from '../../banco/useLeitura';
import { useFecharJanela } from '../../componentes/LinkDeJanela';
import { useMensagem } from '../../componentes/MensagemRapida';
import { anteriores, futuros } from '../../compromissos/regras';
import { useAgora } from '../../datas/useAgora';
import { ENDERECOS } from '../../enderecos';
import { lerCompromissos } from '../dados/fonte';
import { filtrar, SEM_FILTRO, type Filtros } from '../filtros';
import { copiaDe, rascunhoVazio } from '../rascunho';

/** O resumo do WhatsApp vem da leitura pública, para nunca levar nada interno. */
async function lerTudo() {
  const [compromissos, publicos] = await Promise.all([lerCompromissos(), lerAgendaPublica()]);
  return { compromissos, publicos };
}

/** Lista, filtros e janelas da Administração. */
export function useControladorDaAdministracao() {
  const agora = useAgora();
  const { leitura, atualizar, tentarDeNovo } = useLeitura(lerTudo);
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTRO);
  const [resumoAberto, setResumoAberto] = useState(false);
  const { mensagem, avisar } = useMensagem();
  const fecharJanela = useFecharJanela(ENDERECOS.admin);
  const [busca] = useSearchParams();
  const idEmEdicao = useMatch(ENDERECOS.edicao)?.params.id;
  const cadastroAberto = useMatch(ENDERECOS.novo) !== null;

  const compromissos = leitura.dados?.compromissos ?? [];
  const porId = (id: string | null | undefined) => compromissos.find((c) => c.id === id);
  const filtrados = filtrar(compromissos, filtros);
  const original = porId(busca.get('copiar'));

  return {
    leitura,
    tentarDeNovo,
    agora,
    filtros,
    mudarFiltros: (novos: Partial<Filtros>) => setFiltros((atuais) => ({ ...atuais, ...novos })),
    futuros: futuros(filtrados, agora),
    anteriores: anteriores(filtrados, agora),
    mensagem,
    /** Depois de qualquer mudança no banco. */
    aoSalvar: (confirmacao: string) => {
      atualizar();
      avisar(confirmacao);
    },
    fecharJanela,
    cadastro:
      cadastroAberto && leitura.situacao === 'pronta'
        ? { chave: original?.id ?? 'novo', inicial: original ? copiaDe(original) : rascunhoVazio() }
        : null,
    emEdicao: porId(idEmEdicao),
    edicaoNaoEncontrada:
      leitura.situacao === 'pronta' && idEmEdicao !== undefined && !porId(idEmEdicao),
    resumo: {
      aberto: resumoAberto,
      abrir: () => setResumoAberto(true),
      fechar: () => setResumoAberto(false),
    },
  };
}
