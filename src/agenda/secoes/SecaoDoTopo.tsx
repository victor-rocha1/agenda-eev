import { ApoioDoTopo, TituloDaAgenda, Topo } from '../../componentes/Topo';
import { CabecalhoDoSite } from '../../sessao/CabecalhoDoSite';
import { ProximoCompromisso } from '../componentes/ProximoCompromisso';
import type { CompromissoPublico } from '../../compromissos/compromisso';

export function SecaoDoTopo({ proximo }: { proximo: CompromissoPublico | undefined }) {
  return (
    <Topo cabecalho={<CabecalhoDoSite />}>
      <TituloDaAgenda />
      <ApoioDoTopo>
        <ProximoCompromisso compromisso={proximo} />
      </ApoioDoTopo>
    </Topo>
  );
}
