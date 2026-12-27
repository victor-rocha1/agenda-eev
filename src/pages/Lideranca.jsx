import { useState } from 'react';
import { Navigate, useMatch, useSearchParams } from 'react-router';
import Title from '../assets/components/Title/Title';
import Button from '../assets/components/Button/Button';
import { Checkbox, Filter } from '../assets/components/Choice/Choice';
import { Toast, useToast } from '../assets/components/Message/Message';
import { useCloseModal, useOpenModal } from '../assets/components/Modal/Modal';
import Page from '../assets/components/Page/Page';
import { OPCOES_DE_TIPO } from '../assets/components/Tag/Tag';
import AbasDaLideranca from '../assets/sections/AbasDaLideranca/AbasDaLideranca';
import EdicaoDeCompromisso from '../assets/sections/FormularioDeCompromisso/EdicaoDeCompromisso';
import FormularioDeCompromisso from '../assets/sections/FormularioDeCompromisso/FormularioDeCompromisso';
import { Carregamento } from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import ResumoParaWhatsApp from '../assets/sections/ResumoParaWhatsApp/ResumoParaWhatsApp';
import TabelaDeCompromissos from '../assets/sections/TabelaDeCompromissos/TabelaDeCompromissos';
import Topo from '../assets/sections/Topo/Topo';
import { lerAgendaPublica, lerCompromissos } from '../data/compromissos';
import { anteriores, filtrar, futuros, SEM_FILTRO } from '../utils/compromissos';
import { ENDERECOS } from '../utils/enderecos';
import { copiaDe, rascunhoVazio } from '../utils/formulario';
import { useAgora, useLeitura } from '../utils/hooks';

export default function Lideranca() {
  const lideranca = useLideranca();
  const { leitura, cadastro, emEdicao, resumo } = lideranca;
  if (lideranca.edicaoNaoEncontrada) return <Navigate to={ENDERECOS.lideranca} replace />;

  return (
    <>
      <Topo>
        <Title leve="equipe de" forte="Liderança">
          Cadastre e organize todos os compromissos.
        </Title>
      </Topo>

      <Page>
        <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-3">
          <AbasDaLideranca atual={ENDERECOS.lideranca} />
          <Acoes aoAbrirResumo={resumo.abrir} desligadas={leitura.situacao !== 'pronta'} />
        </div>
        <Filtros filtros={lideranca.filtros} aoMudar={lideranca.mudarFiltros} />
        <Carregamento
          leitura={leitura}
          oQue="os compromissos"
          aoTentarDeNovo={lideranca.tentarDeNovo}
        >
          {() => (
            <TabelaDeCompromissos futuros={lideranca.futuros} anteriores={lideranca.anteriores} />
          )}
        </Carregamento>
      </Page>

      {cadastro && (
        <FormularioDeCompromisso
          key={cadastro.chave}
          inicial={cadastro.inicial}
          aoSalvar={lideranca.aoSalvar}
          aoFechar={lideranca.fecharJanela}
        />
      )}
      {emEdicao && (
        <EdicaoDeCompromisso
          key={emEdicao.id}
          compromisso={emEdicao}
          aoSalvar={lideranca.aoSalvar}
          aoFechar={lideranca.fecharJanela}
        />
      )}
      {resumo.aberto && leitura.dados && (
        <ResumoParaWhatsApp
          compromissos={leitura.dados.publicos}
          agora={lideranca.agora}
          aoFechar={resumo.fechar}
        />
      )}
      <Toast {...lideranca.mensagem} />
    </>
  );
}

function Acoes({ aoAbrirResumo, desligadas }) {
  const abrirJanela = useOpenModal();
  return (
    <div className="flex flex-col gap-2.5 lg:ml-auto lg:flex-row-reverse lg:gap-3">
      <Button icone="mais" disabled={desligadas} onClick={() => abrirJanela(ENDERECOS.novo)}>
        Novo compromisso
      </Button>
      <Button variante="secundario" icone="copiar" disabled={desligadas} onClick={aoAbrirResumo}>
        Copiar resumo para WhatsApp
      </Button>
    </div>
  );
}

const TIPOS_DO_FILTRO = [{ valor: 'todos', rotulo: 'Todos' }, ...OPCOES_DE_TIPO];
const STATUS = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'ativo', rotulo: 'Ativos' },
  { valor: 'cancelado', rotulo: 'Cancelados' },
];

function Filtros({ filtros, aoMudar }) {
  return (
    <div
      role="search"
      aria-label="Filtros"
      className="flex flex-col gap-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-5 lg:gap-y-3"
    >
      <div className="flex gap-3 lg:contents">
        <Filter
          rotulo="Tipo"
          opcoes={TIPOS_DO_FILTRO}
          valor={filtros.tipo}
          aoMudar={(tipo) => aoMudar({ tipo })}
        />
        <Filter
          rotulo="Status"
          opcoes={STATUS}
          valor={filtros.status}
          aoMudar={(status) => aoMudar({ status })}
        />
      </div>
      <Checkbox
        rotulo="Exige preparo"
        marcado={filtros.soComPreparo}
        aoMudar={(soComPreparo) => aoMudar({ soComPreparo })}
      />
    </div>
  );
}

/** O resumo do WhatsApp vem da leitura pública, para nunca levar nada interno. */
async function lerTudo() {
  const [compromissos, publicos] = await Promise.all([lerCompromissos(), lerAgendaPublica()]);
  return { compromissos, publicos };
}

/** Lista, filtros e janelas da Liderança. */
function useLideranca() {
  const agora = useAgora();
  const { leitura, atualizar, tentarDeNovo } = useLeitura(lerTudo);
  const [filtros, setFiltros] = useState(SEM_FILTRO);
  const [resumoAberto, setResumoAberto] = useState(false);
  const { mensagem, avisar } = useToast();
  const fecharJanela = useCloseModal(ENDERECOS.lideranca);
  const [busca] = useSearchParams();
  const idEmEdicao = useMatch(ENDERECOS.edicao)?.params.id;
  const cadastroAberto = useMatch(ENDERECOS.novo) !== null;

  const compromissos = leitura.dados?.compromissos ?? [];
  const porId = (id) => compromissos.find((c) => c.id === id);
  const filtrados = filtrar(compromissos, filtros);
  const original = porId(busca.get('copiar'));

  return {
    leitura,
    tentarDeNovo,
    agora,
    filtros,
    mudarFiltros: (novos) => setFiltros((atuais) => ({ ...atuais, ...novos })),
    futuros: futuros(filtrados, agora),
    anteriores: anteriores(filtrados, agora),
    mensagem,
    /** Depois de qualquer mudança no banco. */
    aoSalvar: (confirmacao) => {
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
