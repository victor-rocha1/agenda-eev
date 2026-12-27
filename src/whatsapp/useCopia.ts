import { useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

function selecionar(elemento: HTMLElement | null) {
  if (!elemento) return;
  elemento.focus();
  window.getSelection()?.selectAllChildren(elemento);
}

/**
 * Copia um texto. Se o navegador bloquear, tenta o jeito antigo e, se também não der, deixa o texto
 * selecionado em "previa" para a pessoa copiar à mão. Sem texto, não faz nada.
 */
export function useCopia(texto: string | null, previa: RefObject<HTMLElement | null>) {
  const [situacao, setSituacao] = useState<'parado' | 'copiado' | 'bloqueado'>('parado');

  const copiar = async () => {
    if (texto === null) return;
    try {
      await navigator.clipboard.writeText(texto);
      setSituacao('copiado');
    } catch {
      // A prévia pode só aparecer agora, então a tela precisa ser atualizada antes de selecionar.
      flushSync(() => setSituacao('bloqueado'));
      selecionar(previa.current);
      if (document.execCommand('copy')) setSituacao('copiado');
    }
  };

  return { situacao, copiar, recomecar: () => setSituacao('parado') };
}

export type Copia = Omit<ReturnType<typeof useCopia>, 'recomecar'>;
