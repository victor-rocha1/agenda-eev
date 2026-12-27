import { Outlet } from 'react-router';
import Button from '../assets/components/Button/Button';
import { Options } from '../assets/components/Choice/Choice';
import Icon from '../assets/components/Icon/Icon';
import Message, { Toast } from '../assets/components/Message/Message';
import Page from '../assets/components/Page/Page';
import Calendario from '../assets/sections/Calendario/Calendario';
import DetalheDoCompromisso from '../assets/sections/DetalheDoCompromisso/DetalheDoCompromisso';
import FormularioDeCompromisso from '../assets/sections/FormularioDeCompromisso/FormularioDeCompromisso';
import ListaDeCompromissos, {
  Carregamento,
} from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import NavBar from '../assets/sections/NavBar/NavBar';
import ResumoParaWhatsApp from '../assets/sections/ResumoParaWhatsApp/ResumoParaWhatsApp';
import { ApoioDoTopo, FundoDoTopo, TituloDaAgenda } from '../assets/sections/Topo/Topo';
import { useSessao } from '../data/sessao';
import NaoEncontrado from './NaoEncontrado';
import useAgenda from './useAgenda';
import { diaDaSemana, diaEMes, formatarHora, nomeDoDia } from '../utils/datas';
import { enderecoDe } from '../utils/enderecos';

export default function Agenda() {
  const agenda = useAgenda();
  const { leitura, visualizacao, agora, detalhe, resumo } = agenda;
  if (detalhe.naoEncontrado) return <NaoEncontrado />;

  return (
    <>
      <TopoDaAgenda proximo={agenda.proximo} />

      <Page>
        <AvisoDeAcesso />
        <Acoes
          visualizacao={visualizacao}
          aoMudarVisualizacao={agenda.mudarVisualizacao}
          aoAbrirResumo={resumo.abrir}
          resumoDesligado={leitura.situacao !== 'pronta'}
        />
        <Carregamento leitura={leitura} oQue="a agenda" aoTentarDeNovo={agenda.tentarDeNovo}>
          {(compromissos) =>
            visualizacao === 'lista' ? (
              <Lista compromissos={agenda.futuros} />
            ) : (
              <Calendario
                compromissos={compromissos}
                agora={agora}
                podeCadastrar={agenda.podeCadastrar}
              />
            )
          }
        </Carregamento>
      </Page>

      {detalhe.compromisso && (
        <DetalheDoCompromisso
          key={detalhe.compromisso.id}
          compromisso={detalhe.compromisso}
          aoFechar={agenda.fecharJanela}
        />
      )}
      {agenda.cadastro && (
        <FormularioDeCompromisso
          inicial={agenda.cadastro.inicial}
          aoSalvar={agenda.aoSalvar}
          aoFechar={agenda.fecharJanela}
        />
      )}
      {resumo.aberto && (
        <ResumoParaWhatsApp
          compromissos={agenda.compromissos}
          agora={agora}
          aoFechar={resumo.fechar}
        />
      )}
      <Toast {...agenda.mensagem} />
      {/* Endereços que só algumas pessoas abrem. */}
      <Outlet />
    </>
  );
}

const VISUALIZACOES = [
  { valor: 'lista', rotulo: 'Lista' },
  { valor: 'calendario', rotulo: 'Calendário' },
];

function Acoes({ visualizacao, aoMudarVisualizacao, aoAbrirResumo, resumoDesligado }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <Options
        rotulo="Visualização"
        opcoes={VISUALIZACOES}
        valor={visualizacao}
        aoMudar={aoMudarVisualizacao}
      />
      <Button
        variante="secundario"
        icone="copiar"
        disabled={resumoDesligado}
        onClick={aoAbrirResumo}
      >
        Copiar resumo para WhatsApp
      </Button>
    </div>
  );
}

/** Compromissos futuros por mês. Recebe a lista já em ordem. */
function Lista({ compromissos }) {
  if (compromissos.length === 0) return <Message>Nenhum compromisso marcado</Message>;
  return (
    <ListaDeCompromissos
      compromissos={compromissos}
      endereco={({ id }) => enderecoDe('compromisso', id)}
    />
  );
}

function TopoDaAgenda({ proximo }) {
  return (
    <FundoDoTopo cabecalho={<NavBar />}>
      <TituloDaAgenda />
      <ApoioDoTopo>
        <ProximoCompromisso compromisso={proximo} />
      </ApoioDoTopo>
    </FundoDoTopo>
  );
}

/** Só para quem entrou e ainda não tem papel. */
function AvisoDeAcesso() {
  const { pessoa } = useSessao();
  if (!pessoa || pessoa.papel !== null) return null;
  return (
    <aside
      aria-label="Seu acesso"
      className="flex gap-3 rounded-card border border-borda-sutil bg-fundo-elevado px-4 py-3.5 lg:px-6 lg:py-4.5"
    >
      <Icon nome="relogio" className="size-5" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="tipo-forte">Você está vendo a agenda pública</p>
        <p className="tipo-apoio break-words text-texto-secundario">
          Você entrou com {pessoa.email}. Se é da equipe de música ou da administração, peça a
          liberação à liderança.
        </p>
      </div>
    </aside>
  );
}

/** Frase do topo. Ocupa a linha mesmo vazia, para a tela não pular quando a agenda chega. */
function ProximoCompromisso({ compromisso }) {
  if (!compromisso) return <>&nbsp;</>;
  const { data, hora_inicio, local } = compromisso;
  const dia = diaEMes(data);
  const hora = formatarHora(hora_inicio);
  return (
    <>
      <span className="lg:hidden">
        Próximo: {diaDaSemana(data).toLowerCase()}, {dia}, {hora}, {local}
      </span>
      <span className="hidden lg:inline">
        Próximo compromisso: {nomeDoDia(data).toLowerCase()}, {dia}, às {hora}, {local}
      </span>
    </>
  );
}
