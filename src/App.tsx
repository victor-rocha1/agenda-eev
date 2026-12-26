import { Cabecalho } from './componentes/Cabecalho';
import { TituloDaAgenda, Topo } from './componentes/Topo';

/** A lista de compromissos entra na etapa 3. Por enquanto, a página inicial tem só o topo. */
export function App() {
  return (
    <Topo cabecalho={<Cabecalho />}>
      <TituloDaAgenda />
    </Topo>
  );
}
