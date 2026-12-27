import { useEffect, useState } from 'react';

/** Hora atual, renovada sozinha para o compromisso sair da lista quando termina. */
export function useAgora(): Date {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const renovar = () => setAgora(new Date());
    const relogio = setInterval(renovar, 30_000);
    // O celular congela o relógio com a tela apagada.
    document.addEventListener('visibilitychange', renovar);
    return () => {
      clearInterval(relogio);
      document.removeEventListener('visibilitychange', renovar);
    };
  }, []);
  return agora;
}
