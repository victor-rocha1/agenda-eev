import { useRef, useState } from 'react';

/**
 * Executa uma ação que vai ao banco: uma por vez, com o sinal de carregando e a mensagem de erro.
 * Devolve se deu certo, e o que a pessoa digitou continua na tela quando não dá.
 */
export function useAcao(mensagemDeErro: string) {
  const [executando, setExecutando] = useState(false);
  const [erro, setErro] = useState<string>();
  const ocupada = useRef(false);

  const executar = async (acao: () => Promise<unknown>): Promise<boolean> => {
    if (ocupada.current) return false;
    ocupada.current = true;
    setExecutando(true);
    setErro(undefined);
    try {
      await acao();
      return true;
    } catch {
      setErro(mensagemDeErro);
      return false;
    } finally {
      ocupada.current = false;
      setExecutando(false);
    }
  };

  return { executando, erro, executar };
}
