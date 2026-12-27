import type { CSSProperties } from 'react';
import { CartaoCompromisso } from '../../componentes/CartaoCompromisso';
import { enderecoDoCompromisso } from '../../enderecos';
import type { CompromissoPublico } from '../compromisso';

/** A partir daqui os cartões entram juntos, para ninguém esperar a lista aparecer. */
const ULTIMO_ATRASO = 6;

export function CartoesDeCompromisso({
  compromissos,
}: {
  compromissos: readonly CompromissoPublico[];
}) {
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
            para={enderecoDoCompromisso(compromisso.id)}
          />
        </li>
      ))}
    </ul>
  );
}
