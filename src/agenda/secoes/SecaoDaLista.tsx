import { Aviso } from '../../componentes/Aviso';
import { ListaPorMes } from '../../compromissos/componentes/ListaPorMes';
import type { CompromissoNaLista } from '../../compromissos/compromisso';
import { enderecoDe } from '../../enderecos';

/** Compromissos futuros por mês. Recebe a lista já em ordem. */
export function SecaoDaLista({ compromissos }: { compromissos: readonly CompromissoNaLista[] }) {
  if (compromissos.length === 0) return <Aviso>Nenhum compromisso marcado</Aviso>;
  return (
    <ListaPorMes compromissos={compromissos} endereco={({ id }) => enderecoDe('compromisso', id)} />
  );
}
