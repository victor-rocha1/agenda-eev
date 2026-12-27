import { MensagemRapida } from '../componentes/MensagemRapida';
import { CartaoCentral, CorpoDaPagina } from '../componentes/Pagina';
import { TopoDaPagina } from '../componentes/Topo';
import { useControladorDaConta } from '../conta/controladores/useControladorDaConta';
import { JanelaDeExclusao } from '../conta/janelas/JanelaDeExclusao';
import { JanelaDoUnicoAdmin } from '../conta/janelas/JanelaDoUnicoAdmin';
import { SecaoDosDados } from '../conta/secoes/SecaoDosDados';
import type { Pessoa } from '../sessao/papel';
import { useSessao } from '../sessao/sessao';

export function PaginaDaConta() {
  const { pessoa } = useSessao();
  // O nome digitado recomeça quando a pessoa muda.
  return pessoa && <Conta key={pessoa.email} pessoa={pessoa} />;
}

function Conta({ pessoa }: { pessoa: Pessoa }) {
  const conta = useControladorDaConta(pessoa);
  return (
    <>
      <TopoDaPagina titulo="Minha conta">Seus dados e seu acesso.</TopoDaPagina>
      <CorpoDaPagina>
        <CartaoCentral>
          <SecaoDosDados pessoa={pessoa} controlador={conta} />
        </CartaoCentral>
      </CorpoDaPagina>

      {conta.janela === 'excluir' && (
        <JanelaDeExclusao
          erro={conta.erroAoExcluir}
          excluindo={conta.excluindo}
          aoExcluir={() => void conta.excluir()}
          aoFechar={conta.fecharJanela}
        />
      )}
      {conta.janela === 'unico-admin' && <JanelaDoUnicoAdmin aoFechar={conta.fecharJanela} />}
      <MensagemRapida {...conta.mensagem} />
    </>
  );
}
