import { useState } from 'react';
import { flushSync } from 'react-dom';
import { aplicarTema, comTransicaoDeTema, temaAtual } from '../tema/tema';
import { Icone } from './Icone';

const LADO =
  'transition duration-200 flex size-7 items-center justify-center rounded-controle lg:size-8';

export function AlternadorDeTema() {
  const [tema, setTema] = useState(temaAtual);

  const trocar = () => {
    const novo = tema === 'escuro' ? 'claro' : 'escuro';
    comTransicaoDeTema(() => {
      aplicarTema(novo);
      flushSync(() => setTema(novo));
    });
  };

  return (
    <button
      type="button"
      onClick={trocar}
      aria-label={tema === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      className="toque flex shrink-0 rounded-grupo border border-topo-borda p-0.5"
    >
      <span className={`${LADO} bg-tema-lua-fundo text-tema-lua-icone`}>
        <Icone nome="lua" className="size-3.5 lg:size-4" />
      </span>
      <span className={`${LADO} bg-tema-sol-fundo text-tema-sol-icone`}>
        <Icone nome="sol" className="size-3.5 lg:size-4" />
      </span>
    </button>
  );
}
