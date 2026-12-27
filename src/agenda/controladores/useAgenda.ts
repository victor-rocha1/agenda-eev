import { useCallback, useEffect, useState } from 'react';
import type { CompromissoPublico } from '../compromisso';
import { lerAgendaPublica } from '../dados/fonte';

interface Agenda {
  situacao: 'carregando' | 'erro' | 'pronta';
  compromissos: readonly CompromissoPublico[];
}

const CARREGANDO: Agenda = { situacao: 'carregando', compromissos: [] };
const ERRO: Agenda = { situacao: 'erro', compromissos: [] };

/** Busca a agenda pública e diz em que ponto a busca está. */
export function useAgenda(): Agenda & { tentarDeNovo: () => void } {
  const [agenda, setAgenda] = useState(CARREGANDO);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let valida = true;
    lerAgendaPublica().then(
      (compromissos) => valida && setAgenda({ situacao: 'pronta', compromissos }),
      () => valida && setAgenda(ERRO),
    );
    return () => {
      valida = false;
    };
  }, [tentativa]);

  const tentarDeNovo = useCallback(() => {
    setAgenda(CARREGANDO);
    setTentativa((numero) => numero + 1);
  }, []);
  return { ...agenda, tentarDeNovo };
}
