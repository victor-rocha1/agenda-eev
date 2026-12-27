import { useState } from 'react';
import { Navigate, useMatch, useSearchParams } from 'react-router';
import Title from '../assets/components/Title/Title';
import Button, { ButtonLink } from '../assets/components/Button/Button';
import { Checkbox, Filter } from '../assets/components/Choice/Choice';
import { Toast, useToast } from '../assets/components/Message/Message';
import { useCloseModal, useOpenModal } from '../assets/components/Modal/Modal';
import Page from '../assets/components/Page/Page';
import AbasDaLideranca from '../assets/sections/AbasDaLideranca/AbasDaLideranca';
import EdicaoDeCompromisso from '../assets/sections/FormularioDeCompromisso/EdicaoDeCompromisso';
import FormularioDeCompromisso from '../assets/sections/FormularioDeCompromisso/FormularioDeCompromisso';
import { Carregamento } from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import ResumoParaWhatsApp from '../assets/sections/ResumoParaWhatsApp/ResumoParaWhatsApp';
import TabelaDeCompromissos from '../assets/sections/TabelaDeCompromissos/TabelaDeCompromissos';
import Topo from '../assets/sections/Topo/Topo';
import { lerTextos } from '../data/cadastros';
import { lerAgendaPublica, lerCompromissos, lerOpcoesDoCadastro } from '../data/compromissos';
import { usePode } from '../data/sessao';
import { tagsParaEscolher, tagsParaFiltrar } from '../utils/cadastros';
import { anteriores, filtrar, futuros, SEM_FILTRO } from '../utils/compromissos';
import { enderecoDoCadastro, ENDERECOS } from '../utils/enderecos';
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
        <Filtros
          tags={lideranca.tags}
          filtros={lideranca.filtros}
          aoMudar={lideranca.mudarFiltros}
        />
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
          opcoes={leitura.dados.opcoes}
          aoSalvar={lideranca.aoSalvar}
          aoFechar={lideranca.fecharJanela}
        />
      )}
      {emEdicao && (
        <EdicaoDeCompromisso
          key={emEdicao.id}
          compromisso={emEdicao}
          opcoes={leitura.dados.opcoes}
          aoSalvar={lideranca.aoSalvar}
          aoFechar={lideranca.fecharJanela}
        />
      )}
      {resumo.aberto && leitura.dados && (
        <ResumoParaWhatsApp
          titulo={leitura.dados.textos.whatsapp_titulo}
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
  const cuidaDosCadastros = usePode('gerenciar_cadastros');
  const mudaTextos = usePode('mudar_textos');
  return (
    <div className="flex flex-col gap-2.5 lg:ml-auto lg:flex-row-reverse lg:gap-3">
      <Button icone="mais" disabled={desligadas} onClick={() => abrirJanela(ENDERECOS.novo)}>
        Novo compromisso
      </Button>
      <Button variante="secundario" icone="copiar" disabled={desligadas} onClick={aoAbrirResumo}>
        Copiar resumo para WhatsApp
      </Button>
      {(cuidaDosCadastros || mudaTextos) && (
        <ButtonLink
          variante="secundario"
          icone="lista"
          para={cuidaDosCadastros ? enderecoDoCadastro('tags') : ENDERECOS.textos}
        >
          Tags, endereços e modelos
        </ButtonLink>
      )}
    </div>
  );
}

const STATUS = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'ativo', rotulo: 'Ativos' },
  { valor: 'cancelado', rotulo: 'Cancelados' },
];

function Filtros({ tags, filtros, aoMudar }) {
  return (
    <div
      role="search"
      aria-label="Filtros"
      className="flex flex-col gap-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-5 lg:gap-y-3"
    >
      <div className="flex gap-3 lg:contents">
        <Filter
          rotulo="Tipo"
          opcoes={[
            { valor: 'todos', rotulo: 'Todos' },
            ...tags.map(({ codigo, nome }) => ({ valor: codigo, rotulo: nome })),
          ]}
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
  const [compromissos, publicos, opcoes, textos] = await Promise.all([
    lerCompromissos(),
    lerAgendaPublica(),
    lerOpcoesDoCadastro(),
    lerTextos(),
  ]);
  return { compromissos, publicos, opcoes, textos };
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
  const tags = leitura.dados?.opcoes.tags ?? [];
  const porId = (id) => compromissos.find((c) => c.id === id);
  const filtrados = filtrar(compromissos, filtros);
  const original = porId(busca.get('copiar'));

  return {
    leitura,
    tentarDeNovo,
    agora,
    tags: tagsParaFiltrar(tags, compromissos),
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
        ? {
            chave: original?.id ?? 'novo',
            inicial: original ? copiaDe(original) : rascunhoVazio(tagsParaEscolher(tags)[0]),
          }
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
