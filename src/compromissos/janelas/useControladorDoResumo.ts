import { useState, type RefObject } from 'react';
import { useCopia } from '../../whatsapp/useCopia';
import { textoDaAgenda, type Periodo } from '../../whatsapp/textos';
import type { CompromissoPublico } from '../compromisso';

/** Período escolhido, texto do resumo e cópia. */
export function useControladorDoResumo(
  compromissos: readonly CompromissoPublico[],
  agora: Date,
  previa: RefObject<HTMLElement | null>,
) {
  const [periodo, setPeriodo] = useState<Periodo>('7');
  const texto = textoDaAgenda(compromissos, periodo, agora);
  const { recomecar, ...copia } = useCopia(texto, previa);

  return {
    periodo,
    mudarPeriodo: (novo: Periodo) => {
      setPeriodo(novo);
      recomecar();
    },
    texto,
    copia,
  };
}
