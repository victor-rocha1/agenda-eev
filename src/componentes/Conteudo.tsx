import type { ReactNode } from 'react';
import type { Leitura } from '../banco/useLeitura';
import { CartaoCarregando } from '../compromissos/componentes/CartaoCompromisso';
import { Aviso } from './Aviso';

interface Props<T> {
  leitura: Leitura<T>;
  /** O que está sendo buscado: "a agenda". */
  oQue: string;
  aoTentarDeNovo: () => void;
  children: (dados: T) => ReactNode;
}

/** Mostra a espera e o erro de uma busca, e o conteúdo quando os dados chegam. */
export function Conteudo<T>({ leitura, oQue, aoTentarDeNovo, children }: Props<T>) {
  if (leitura.situacao === 'carregando') {
    return (
      <div role="status" aria-label={`Carregando ${oQue}`} className="flex flex-col gap-3">
        <CartaoCarregando />
        <CartaoCarregando />
        <CartaoCarregando />
      </div>
    );
  }
  if (leitura.situacao === 'erro') {
    return (
      <Aviso aoTentarDeNovo={aoTentarDeNovo}>
        Não foi possível carregar {oQue}. Confira a internet e tente de novo.
      </Aviso>
    );
  }
  return children(leitura.dados);
}
