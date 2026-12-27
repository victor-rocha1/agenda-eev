import { useState } from 'react';
import { hojeEmBrasilia } from '../../datas/brasilia';
import type { CompromissoNaLista } from '../../compromissos/compromisso';
import { diasDoCalendario, futuros, mudarMes, ordenar, proximo } from '../../compromissos/regras';

export type Sentido = 'anterior' | 'seguinte';

/** Mês à vista, dia escolhido e o que há em cada dia. */
export function useControladorDoCalendario(
  compromissos: readonly CompromissoNaLista[],
  agora: Date,
) {
  const hoje = hojeEmBrasilia(agora);
  // Abre no dia do próximo compromisso, como no Figma, ou em hoje quando não há nenhum.
  const [escolhido, escolher] = useState(() => proximo(futuros(compromissos, agora))?.data ?? hoje);
  const [mes, setMes] = useState(() => escolhido.slice(0, 7));
  // O calendário só desliza depois que a pessoa troca o mês.
  const [sentido, setSentido] = useState<Sentido | null>(null);

  const emOrdem = ordenar(compromissos);
  const dias = diasDoCalendario(mes).map((data) => ({
    data,
    compromissos: emOrdem.filter((compromisso) => compromisso.data === data),
    doMes: data.startsWith(mes),
    ehHoje: data === hoje,
    escolhido: data === escolhido,
  }));

  return {
    mes,
    sentido,
    dias,
    /** Vazio quando o dia escolhido ficou em outro mês. */
    diaEscolhido: dias.find((dia) => dia.escolhido),
    escolher,
    trocarMes: (novo: Sentido) => {
      setSentido(novo);
      setMes(mudarMes(mes, novo === 'seguinte' ? 1 : -1));
    },
  };
}

export type DiaDoMes = ReturnType<typeof useControladorDoCalendario>['dias'][number];
