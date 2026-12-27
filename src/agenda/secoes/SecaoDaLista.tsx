import { Aviso } from '../../componentes/Aviso';
import { nomeDoMes } from '../../datas/brasilia';
import { CartoesDeCompromisso } from '../componentes/CartoesDeCompromisso';
import type { CompromissoPublico } from '../compromisso';
import { agruparPorMes } from '../regras';

/** Compromissos futuros por mês. Recebe a lista já em ordem. */
export function SecaoDaLista({ compromissos }: { compromissos: readonly CompromissoPublico[] }) {
  if (compromissos.length === 0) return <Aviso>Nenhum compromisso marcado</Aviso>;
  return agruparPorMes(compromissos).map(({ mes, compromissos: doMes }) => (
    <section key={mes} className="flex flex-col gap-3 lg:flex-row lg:gap-8">
      <h2 className="animate-entrar tipo-secao lg:w-50 lg:shrink-0">{nomeDoMes(mes)}</h2>
      <CartoesDeCompromisso compromissos={doMes} />
    </section>
  ));
}
