import { useCallback, useEffect, useState } from 'react';

export type Leitura<T> =
  | { situacao: 'carregando'; dados: null }
  | { situacao: 'erro'; dados: null }
  | { situacao: 'pronta'; dados: T };

const CARREGANDO = { situacao: 'carregando', dados: null } as const;
const ERRO = { situacao: 'erro', dados: null } as const;

/**
 * Busca dados e diz em que ponto a busca está. "ler" precisa ser sempre a mesma função, ou a busca
 * recomeça a cada desenho da tela.
 */
export function useLeitura<T>(ler: () => Promise<T>) {
  const [leitura, setLeitura] = useState<Leitura<T>>(CARREGANDO);
  const [vez, setVez] = useState(0);

  useEffect(() => {
    let valida = true;
    ler().then(
      (dados) => valida && setLeitura({ situacao: 'pronta', dados }),
      () => valida && setLeitura(ERRO),
    );
    return () => {
      valida = false;
    };
  }, [ler, vez]);

  /** Busca de novo e troca os dados só quando chegarem, sem a tela piscar. */
  const atualizar = useCallback(() => setVez((numero) => numero + 1), []);
  const tentarDeNovo = useCallback(() => {
    setLeitura(CARREGANDO);
    atualizar();
  }, [atualizar]);

  return { leitura, atualizar, tentarDeNovo };
}
