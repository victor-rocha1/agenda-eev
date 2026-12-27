import { useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

function selecionar(elemento: HTMLElement | null) {
  if (!elemento) return;
  elemento.focus();
  if (elemento instanceof HTMLInputElement) elemento.select();
  else window.getSelection()?.selectAllChildren(elemento);
}

/**
 * Copia um texto. Se o navegador bloquear, tenta o jeito antigo e, se também não der, deixa o texto
 * selecionado em "previa" para a pessoa copiar à mão. Sem texto, não faz nada.
 */
export function useCopia(texto: string | null, previa: RefObject<HTMLElement | null>) {
  const [situacao, setSituacao] = useState<'parado' | 'copiado' | 'bloqueado'>('parado');

  /** Devolve se copiou. */
  const copiar = async (): Promise<boolean> => {
    if (texto === null) return false;
    try {
      await navigator.clipboard.writeText(texto);
      setSituacao('copiado');
      return true;
    } catch {
      // A prévia pode só aparecer agora, então a tela precisa ser atualizada antes de selecionar.
      flushSync(() => setSituacao('bloqueado'));
      selecionar(previa.current);
      const copiou = document.execCommand('copy');
      if (copiou) setSituacao('copiado');
      return copiou;
    }
  };

  return { situacao, copiar, recomecar: () => setSituacao('parado') };
}

export type Copia = Omit<ReturnType<typeof useCopia>, 'recomecar'>;
