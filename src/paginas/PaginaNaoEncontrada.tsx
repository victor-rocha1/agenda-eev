import { LinkBotao } from '../componentes/Botao';
import { Cabecalho } from '../componentes/Cabecalho';
import { CartaoCentral, CorpoDaPagina } from '../componentes/Pagina';
import { ApoioDoTopo, TituloDaTela, Topo } from '../componentes/Topo';
import { ENDERECOS } from '../enderecos';

export function PaginaNaoEncontrada() {
  return (
    <>
      <Topo cabecalho={<Cabecalho hrefDeEntrar={ENDERECOS.entrar} />}>
        <TituloDaTela>Compromisso não encontrado</TituloDaTela>
        <ApoioDoTopo>Ele pode ter sido excluído, ou o link está incompleto.</ApoioDoTopo>
      </Topo>
      <CorpoDaPagina>
        <CartaoCentral>
          <LinkBotao para={ENDERECOS.agenda} icone="calendario" larguraTotal>
            Ver a agenda
          </LinkBotao>
        </CartaoCentral>
      </CorpoDaPagina>
    </>
  );
}
