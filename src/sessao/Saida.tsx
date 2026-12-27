import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ENDERECOS } from '../enderecos';
import { useSessao } from './sessao';

/**
 * "Sair" é um endereço, e não só um botão, para a tela com mudanças não salvas perguntar antes, como
 * em qualquer outra saída.
 */
export function Saida() {
  const { sair } = useSessao();
  const navegar = useNavigate();
  useEffect(() => {
    void sair().finally(() => navegar(ENDERECOS.agenda, { replace: true }));
    // Só ao abrir o endereço.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
