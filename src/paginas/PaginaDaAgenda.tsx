import { useControladorDaAgenda } from '../agenda/controladores/useControladorDaAgenda';
import { JanelaDoCompromisso } from '../agenda/janelas/JanelaDoCompromisso';
import { JanelaDoResumo } from '../agenda/janelas/JanelaDoResumo';
import { SecaoCarregando } from '../agenda/secoes/SecaoCarregando';
import { SecaoDaLista } from '../agenda/secoes/SecaoDaLista';
import { SecaoDeAcoes } from '../agenda/secoes/SecaoDeAcoes';
import { SecaoDoCalendario } from '../agenda/secoes/SecaoDoCalendario';
import { SecaoDoTopo } from '../agenda/secoes/SecaoDoTopo';
import { Aviso } from '../componentes/Aviso';
import { CorpoDaPagina } from '../componentes/Pagina';
import { PaginaNaoEncontrada } from './PaginaNaoEncontrada';

export function PaginaDaAgenda() {
  const agenda = useControladorDaAgenda();
  const { situacao, visualizacao, compromissos, agora, detalhe, resumo } = agenda;
  const pronta = situacao === 'pronta';
  if (detalhe.naoEncontrado) return <PaginaNaoEncontrada />;

  return (
    <>
      <SecaoDoTopo proximo={agenda.proximo} />

      <CorpoDaPagina>
        <SecaoDeAcoes
          visualizacao={visualizacao}
          aoMudarVisualizacao={agenda.mudarVisualizacao}
          aoAbrirResumo={resumo.abrir}
          resumoDesligado={!pronta}
        />
        {situacao === 'carregando' && <SecaoCarregando />}
        {situacao === 'erro' && (
          <Aviso aoTentarDeNovo={agenda.tentarDeNovo}>
            Não foi possível carregar a agenda. Confira a internet e tente de novo.
          </Aviso>
        )}
        {pronta && visualizacao === 'lista' && <SecaoDaLista compromissos={agenda.futuros} />}
        {pronta && visualizacao === 'calendario' && (
          <SecaoDoCalendario compromissos={compromissos} agora={agora} />
        )}
      </CorpoDaPagina>

      {detalhe.compromisso && (
        <JanelaDoCompromisso
          key={detalhe.compromisso.id}
          compromisso={detalhe.compromisso}
          aoFechar={detalhe.fechar}
        />
      )}
      {resumo.aberto && (
        <JanelaDoResumo compromissos={compromissos} agora={agora} aoFechar={resumo.fechar} />
      )}
    </>
  );
}
