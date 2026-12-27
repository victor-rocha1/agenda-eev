import { Cabecalho } from '../../componentes/Cabecalho';
import { ApoioDoTopo, TituloDaAgenda, Topo } from '../../componentes/Topo';
import { ENDERECOS } from '../../enderecos';
import { ProximoCompromisso } from '../componentes/ProximoCompromisso';
import type { CompromissoPublico } from '../compromisso';

export function SecaoDoTopo({ proximo }: { proximo: CompromissoPublico | undefined }) {
  return (
    <Topo cabecalho={<Cabecalho hrefDeEntrar={ENDERECOS.entrar} />}>
      <TituloDaAgenda />
      <ApoioDoTopo>
        <ProximoCompromisso compromisso={proximo} />
      </ApoioDoTopo>
    </Topo>
  );
}
