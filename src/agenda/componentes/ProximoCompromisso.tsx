import { diaDaSemana, diaEMes, formatarHora, nomeDoDia } from '../../datas/brasilia';
import type { CompromissoPublico } from '../../compromissos/compromisso';

/** Frase do topo. Ocupa a linha mesmo vazia, para a tela não pular quando a agenda chega. */
export function ProximoCompromisso({
  compromisso,
}: {
  compromisso: CompromissoPublico | undefined;
}) {
  if (!compromisso) return <>&nbsp;</>;
  const { data, hora_inicio, local } = compromisso;
  const dia = diaEMes(data);
  const hora = formatarHora(hora_inicio);
  return (
    <>
      <span className="lg:hidden">
        Próximo: {diaDaSemana(data).toLowerCase()}, {dia}, {hora}, {local}
      </span>
      <span className="hidden lg:inline">
        Próximo compromisso: {nomeDoDia(data).toLowerCase()}, {dia}, às {hora}, {local}
      </span>
    </>
  );
}
