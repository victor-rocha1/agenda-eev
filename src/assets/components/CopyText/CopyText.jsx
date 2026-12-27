import { useState } from 'react';
import { flushSync } from 'react-dom';
import Button from '../Button/Button';
import { ErrorText, Toast } from '../Message/Message';

function selecionar(elemento) {
  if (!elemento) return;
  elemento.focus();
  if (elemento instanceof HTMLInputElement) elemento.select();
  else window.getSelection()?.selectAllChildren(elemento);
}

/**
 * Copia um texto. Se o navegador bloquear, tenta o jeito antigo e, se também não der, deixa o texto
 * selecionado em "previa" para a pessoa copiar à mão. Sem texto, não faz nada.
 */
export function useCopy(texto, previa) {
  const [situacao, setSituacao] = useState('parado');

  /** Devolve se copiou. */
  const copiar = async () => {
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

/** Botão de copiar com a confirmação e o aviso de bloqueio. */
export function CopyButton({ children, variante, copia, desligado }) {
  const copiado = copia.situacao === 'copiado';
  return (
    <>
      {copia.situacao === 'bloqueado' && (
        <ErrorText>
          O navegador bloqueou a cópia. O texto acima já está selecionado: copie à mão.
        </ErrorText>
      )}
      <Button
        larguraTotal
        disabled={desligado}
        variante={copiado ? 'secundario' : variante}
        icone={copiado ? 'check' : 'copiar'}
        onClick={() => copia.copiar()}
      >
        {copiado ? 'Texto copiado' : children}
      </Button>
      <Toast texto={copiado ? 'Texto copiado. Agora é só colar no grupo.' : ''} />
    </>
  );
}

/** Mostra o texto como ele vai para o WhatsApp. */
export function TextPreview({ texto, ref }) {
  return (
    <div
      ref={ref}
      role="region"
      aria-label="Prévia do texto"
      tabIndex={-1}
      className="rounded-grupo border border-borda-sutil bg-fundo-base p-4 tipo-apoio break-words whitespace-pre-wrap select-text"
    >
      {texto}
    </div>
  );
}
