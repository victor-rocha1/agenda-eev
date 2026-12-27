import { Outlet } from 'react-router';
import Button from '../assets/components/Button/Button';
import { Options } from '../assets/components/Choice/Choice';
import Message, { Toast } from '../assets/components/Message/Message';
import Page from '../assets/components/Page/Page';
import Title from '../assets/components/Title/Title';
import Calendario from '../assets/sections/Calendario/Calendario';
import DetalheDoCompromisso from '../assets/sections/DetalheDoCompromisso/DetalheDoCompromisso';
import FormularioDeCompromisso from '../assets/sections/FormularioDeCompromisso/FormularioDeCompromisso';
import ListaDeCompromissos, {
  Carregamento,
} from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import ResumoParaWhatsApp from '../assets/sections/ResumoParaWhatsApp/ResumoParaWhatsApp';
import Topo from '../assets/sections/Topo/Topo';
import NaoEncontrado from './NaoEncontrado';
import useAgenda from './useAgenda';
import { horarioELocal } from '../utils/compromissos';
import { diaDaSemana, diaEMes, nomeDoDia } from '../utils/datas';
import { enderecoDe } from '../utils/enderecos';

export default function Agenda() {
  const agenda = useAgenda();
  const { leitura, visualizacao, agora, detalhe, resumo } = agenda;
  if (detalhe.naoEncontrado) return <NaoEncontrado />;

  return (
    <>
      <Topo>
        <Title leve={agenda.textos.agenda_leve} forte={agenda.textos.agenda_forte}>
          <ProximoCompromisso compromisso={agenda.proximo} />
        </Title>
      </Topo>

      <Page>
        <Acoes
          visualizacao={visualizacao}
          aoMudarVisualizacao={agenda.mudarVisualizacao}
          aoAbrirResumo={resumo.abrir}
          resumoDesligado={leitura.situacao !== 'pronta'}
        />
        <Carregamento leitura={leitura} oQue="a agenda" aoTentarDeNovo={agenda.tentarDeNovo}>
          {({ compromissos }) =>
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
          {...agenda.cadastro}
          aoSalvar={agenda.aoSalvar}
          aoFechar={agenda.fecharJanela}
        />
      )}
      {resumo.aberto && (
        <ResumoParaWhatsApp
          titulo={agenda.textos.whatsapp_titulo}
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

/** Frase do topo. Ocupa a linha mesmo vazia, para a tela não pular quando a agenda chega. */
function ProximoCompromisso({ compromisso }) {
  if (!compromisso) return <>&nbsp;</>;
  const { data, hora_inicio } = compromisso;
  const dia = diaEMes(data);
  const quando = horarioELocal({ ...compromisso, hora_fim: null });
  return (
    <>
      <span className="lg:hidden">
        Próximo: {diaDaSemana(data).toLowerCase()}, {dia}, {quando}
      </span>
      <span className="hidden lg:inline">
        Próximo compromisso: {nomeDoDia(data).toLowerCase()}, {dia}, {hora_inicio && 'às '}
        {quando}
      </span>
    </>
  );
}
