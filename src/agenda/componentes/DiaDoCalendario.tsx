import { LinkDeJanela } from '../../componentes/LinkDeJanela';
import { TIPOS } from '../../componentes/Tag';
import { diaEMes, nomeDoDia } from '../../datas/brasilia';
import { enderecoDe } from '../../enderecos';
import type { CompromissoPublico } from '../../compromissos/compromisso';
import type { DiaDoMes } from '../controladores/useControladorDoCalendario';

/** Cabem quatro pontos no dia do celular. A lista embaixo mostra todos. */
const MAXIMO_DE_PONTOS = 4;

interface Props {
  dia: DiaDoMes;
  aoEscolher: () => void;
}

/**
 * O botão cobre o dia inteiro e escolhe o dia. No computador, os títulos ficam por cima dele e
 * abrem o compromisso direto.
 */
export function DiaDoCalendario({ dia, aoEscolher }: Props) {
  const { data, compromissos, doMes, ehHoje, escolhido } = dia;
  return (
    <div
      className={`relative flex h-11.5 min-w-0 flex-col items-center justify-center gap-1 rounded-controle border transition-colors duration-200 hover:bg-fundo-elevado lg:h-auto lg:min-h-25 lg:items-stretch lg:justify-start lg:p-2 ${escolhido ? 'border-texto-principal' : 'border-transparent lg:border-borda-sutil'} ${doMes ? 'text-texto-principal' : 'text-texto-secundario'}`}
    >
      <button
        type="button"
        onClick={aoEscolher}
        aria-pressed={escolhido}
        aria-current={ehHoje ? 'date' : undefined}
        aria-label={[`${nomeDoDia(data)}, ${diaEMes(data)}`, ...compromissos.map(descrever)].join(
          '. ',
        )}
        className="tipo-rotulo after:absolute after:-inset-px after:rounded-controle focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--foco,var(--texto-principal)) lg:text-left"
      >
        {Number(data.slice(8))}
      </button>
      <span className="flex h-1.5 gap-[3px] lg:hidden">
        {compromissos.slice(0, MAXIMO_DE_PONTOS).map(({ id, tipo }) => (
          <span key={id} className={`size-1.5 rounded-full ${TIPOS[tipo].ponto}`} />
        ))}
      </span>
      {compromissos.map((compromisso) => (
        <LinkDeJanela
          key={compromisso.id}
          to={enderecoDe('compromisso', compromisso.id)}
          aria-label={descrever(compromisso)}
          title={compromisso.titulo}
          className={`relative hidden truncate rounded-tag px-1.5 py-[3px] tipo-badge transition duration-200 hover:brightness-110 active:scale-97 lg:block ${TIPOS[compromisso.tipo].cores} ${compromisso.status === 'cancelado' ? 'line-through' : ''}`}
        >
          {compromisso.titulo}
        </LinkDeJanela>
      ))}
    </div>
  );
}

const descrever = ({ titulo, status }: CompromissoPublico) =>
  status === 'cancelado' ? `${titulo}, cancelado` : titulo;
