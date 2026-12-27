import { LinkBotao } from '../componentes/Botao';
import { CartaoCentral, CorpoDaPagina } from '../componentes/Pagina';
import { TopoDaPagina } from '../componentes/Topo';
import { ENDERECOS } from '../enderecos';

export function PaginaNaoEncontrada() {
  return (
    <>
      <TopoDaPagina titulo="Compromisso não encontrado">
        Ele pode ter sido excluído, ou o link está incompleto.
      </TopoDaPagina>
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
