import type { CSSProperties } from 'react';
import { CartaoCompromisso } from './CartaoCompromisso';
import type { CompromissoNaLista } from '../compromisso';

/** A partir daqui os cartões entram juntos, para ninguém esperar a lista aparecer. */
const ULTIMO_ATRASO = 6;

export interface PropsDosCartoes {
  compromissos: readonly CompromissoNaLista[];
  /** Para onde cada cartão leva. */
  endereco: (compromisso: CompromissoNaLista) => string;
  /** Escreve "Ativo" em quem não está cancelado. */
  comStatus?: boolean;
}

export function CartoesDeCompromisso({ compromissos, endereco, comStatus }: PropsDosCartoes) {
  return (
    <ul className="flex min-w-0 flex-1 flex-col gap-3">
      {compromissos.map((compromisso, posicao) => (
        <li
          key={compromisso.id}
          className="animate-entrar"
          style={{ '--ordem': Math.min(posicao, ULTIMO_ATRASO) } as CSSProperties}
        >
          <CartaoCompromisso
            compromisso={compromisso}
            para={endereco(compromisso)}
            comStatus={comStatus}
          />
        </li>
      ))}
    </ul>
  );
}
