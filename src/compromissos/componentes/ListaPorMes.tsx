import { nomeDoMes } from '../../datas/brasilia';
import { agruparPorMes } from '../regras';
import { CartoesDeCompromisso, type PropsDosCartoes } from './CartoesDeCompromisso';

/** Cartões separados por mês, na ordem em que chegam. */
export function ListaPorMes({ compromissos, ...cartoes }: PropsDosCartoes) {
  return agruparPorMes(compromissos).map(({ mes, compromissos: doMes }) => (
    <section key={mes} className="flex flex-col gap-3 lg:flex-row lg:gap-8">
      <h2 className="animate-entrar tipo-secao lg:w-50 lg:shrink-0">{nomeDoMes(mes)}</h2>
      <CartoesDeCompromisso compromissos={doMes} {...cartoes} />
    </section>
  ));
}
