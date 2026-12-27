import { useId } from 'react';
import { CORES_DE_TAG } from '../Tag/Tag';

/** Escolha de uma cor da paleta das tags, com uma amostra do texto por cima. */
export default function ColorPicker({ rotulo, valor, aoMudar }) {
  const id = useId();
  return (
    <fieldset>
      <legend className="mb-2 tipo-rotulo">{rotulo}</legend>
      <div className="grid grid-cols-5 gap-2 lg:grid-cols-9">
        {Object.entries(CORES_DE_TAG).map(([cor, { nome, cores }]) => (
          <label
            key={cor}
            className={`relative flex h-11 cursor-pointer items-center justify-center rounded-controle tipo-badge outline-offset-2 transition duration-200 hover:brightness-110 has-checked:ring-2 has-checked:ring-texto-principal has-focus-visible:outline-2 has-focus-visible:outline-texto-principal ${cores}`}
          >
            <input
              type="radio"
              name={id}
              aria-label={nome}
              checked={cor === valor}
              onChange={() => aoMudar(cor)}
              className="absolute inset-0 size-full cursor-pointer appearance-none focus-visible:outline-none"
            />
            <span aria-hidden="true">Aa</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
