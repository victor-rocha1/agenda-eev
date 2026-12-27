import { Outlet } from 'react-router';
import { AvisoDeAcesso } from '../agenda/componentes/AvisoDeAcesso';
import { useControladorDaAgenda } from '../agenda/controladores/useControladorDaAgenda';
import { SecaoDaLista } from '../agenda/secoes/SecaoDaLista';
import { SecaoDeAcoes } from '../agenda/secoes/SecaoDeAcoes';
import { SecaoDoCalendario } from '../agenda/secoes/SecaoDoCalendario';
import { SecaoDoTopo } from '../agenda/secoes/SecaoDoTopo';
import { JanelaDeCadastro } from '../administracao/janelas/JanelaDeCadastro';
import { Conteudo } from '../componentes/Conteudo';
import { MensagemRapida } from '../componentes/MensagemRapida';
import { CorpoDaPagina } from '../componentes/Pagina';
import { JanelaDoCompromisso } from '../compromissos/janelas/JanelaDoCompromisso';
import { JanelaDoResumo } from '../compromissos/janelas/JanelaDoResumo';
import { PaginaNaoEncontrada } from './PaginaNaoEncontrada';

export function PaginaDaAgenda() {
  const agenda = useControladorDaAgenda();
  const { leitura, visualizacao, agora, detalhe, resumo } = agenda;
  if (detalhe.naoEncontrado) return <PaginaNaoEncontrada />;

  return (
    <>
      <SecaoDoTopo proximo={agenda.proximo} />

      <CorpoDaPagina>
        <AvisoDeAcesso />
        <SecaoDeAcoes
          visualizacao={visualizacao}
          aoMudarVisualizacao={agenda.mudarVisualizacao}
          aoAbrirResumo={resumo.abrir}
          resumoDesligado={leitura.situacao !== 'pronta'}
        />
        <Conteudo leitura={leitura} oQue="a agenda" aoTentarDeNovo={agenda.tentarDeNovo}>
          {(compromissos) =>
            visualizacao === 'lista' ? (
              <SecaoDaLista compromissos={agenda.futuros} />
            ) : (
              <SecaoDoCalendario
                compromissos={compromissos}
                agora={agora}
                podeCadastrar={agenda.podeCadastrar}
              />
            )
          }
        </Conteudo>
      </CorpoDaPagina>

      {detalhe.compromisso && (
        <JanelaDoCompromisso
          key={detalhe.compromisso.id}
          compromisso={detalhe.compromisso}
          aoFechar={agenda.fecharJanela}
        />
      )}
      {agenda.cadastro && (
        <JanelaDeCadastro
          inicial={agenda.cadastro.inicial}
          aoSalvar={agenda.aoSalvar}
          aoFechar={agenda.fecharJanela}
        />
      )}
      {resumo.aberto && (
        <JanelaDoResumo compromissos={agenda.compromissos} agora={agora} aoFechar={resumo.fechar} />
      )}
      <MensagemRapida {...agenda.mensagem} />
      {/* Endereços que só algumas pessoas abrem. */}
      <Outlet />
    </>
  );
}
