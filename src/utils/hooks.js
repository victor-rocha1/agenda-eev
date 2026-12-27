import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';

const CARREGANDO = { situacao: 'carregando', dados: null };
const ERRO = { situacao: 'erro', dados: null };

/**
 * Busca dados e diz em que ponto a busca está. "ler" precisa ser sempre a mesma função, ou a busca
 * recomeça a cada desenho da tela.
 */
export function useLeitura(ler) {
  const [leitura, setLeitura] = useState(CARREGANDO);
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

/**
 * Executa uma ação que vai ao banco: uma por vez, com o sinal de carregando e a mensagem de erro.
 * Devolve se deu certo, e o que a pessoa digitou continua na tela quando não dá.
 */
export function useAcao(mensagemDeErro) {
  const [executando, setExecutando] = useState(false);
  const [erro, setErro] = useState();
  const ocupada = useRef(false);

  const executar = async (acao) => {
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

/** Hora atual, renovada sozinha para o compromisso sair da lista quando termina. */
export function useAgora() {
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

/**
 * Segura a pessoa na tela enquanto há mudança não salva: em links do site, no "voltar" do aparelho e
 * ao fechar a aba. "pedir" faz o mesmo com uma ação da própria tela.
 */
export function useMudancasNaoSalvas(mudou) {
  const liberado = useRef(false);
  const [pendente, setPendente] = useState(null);
  const bloqueio = useBlocker(() => mudou && !liberado.current);

  useEffect(() => {
    if (!mudou) return;
    liberado.current = false;
    const avisar = (evento) => evento.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [mudou]);

  /** Deixa sair sem perguntar. A proteção volta na próxima mudança. */
  const liberar = () => {
    liberado.current = true;
  };

  return {
    perguntando: pendente !== null || bloqueio.state === 'blocked',
    pedir: (acao) => {
      if (mudou) setPendente(() => acao);
      else acao();
    },
    /** Para "podeFechar" de uma janela: se houver mudanças, segura e pergunta. */
    podeSair: (acao) => {
      if (!mudou || liberado.current) return true;
      setPendente(() => acao);
      return false;
    },
    ficar: () => {
      setPendente(null);
      bloqueio.reset?.();
    },
    sair: () => {
      liberar();
      setPendente(null);
      pendente?.();
      bloqueio.proceed?.();
    },
    liberar,
  };
}
