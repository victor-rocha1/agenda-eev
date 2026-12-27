import { Conteudo } from '../componentes/Conteudo';
import { CorpoDaPagina } from '../componentes/Pagina';
import { TopoDaPagina } from '../componentes/Topo';
import { JanelaDoCompromisso } from '../compromissos/janelas/JanelaDoCompromisso';
import { useControladorDaMusica } from '../musica/controladores/useControladorDaMusica';
import { SecaoDaLista } from '../musica/secoes/SecaoDaLista';
import { SecaoDeFiltros } from '../musica/secoes/SecaoDeFiltros';
import { PaginaNaoEncontrada } from './PaginaNaoEncontrada';

export function PaginaDaMusica() {
  const musica = useControladorDaMusica();
  const { filtros, detalhe } = musica;
  if (musica.detalheNaoEncontrado) return <PaginaNaoEncontrada />;

  return (
    <>
      <TopoDaPagina titulo="Equipe de Música">
        {filtros.periodo === 'anteriores'
          ? 'Compromissos que já passaram, do mais recente ao mais antigo.'
          : 'Escala e repertório dos próximos compromissos.'}
      </TopoDaPagina>

      <CorpoDaPagina>
        <SecaoDeFiltros filtros={filtros} aoMudar={musica.mudarFiltros} />
        <Conteudo
          leitura={musica.leitura}
          oQue="os compromissos"
          aoTentarDeNovo={musica.tentarDeNovo}
        >
          {() => (
            <SecaoDaLista
              filtros={filtros}
              compromissos={musica.compromissos}
              endereco={musica.endereco}
            />
          )}
        </Conteudo>
      </CorpoDaPagina>

      {detalhe && (
        <JanelaDoCompromisso
          key={detalhe.id}
          compromisso={detalhe}
          aoFechar={musica.fecharDetalhe}
        />
      )}
    </>
  );
}
