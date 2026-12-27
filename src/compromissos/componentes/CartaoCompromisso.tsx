import type { CompromissoNaLista } from '../compromisso';
import { diaDaSemana, diaEMes, formatarPeriodo } from '../../datas/brasilia';
import { Icone } from '../../componentes/Icone';
import { LinkDeJanela } from '../../componentes/LinkDeJanela';
import { SeloExigePreparo, TagCancelado, TagDeTipo } from '../../componentes/Tag';

interface Props {
  compromisso: Omit<CompromissoNaLista, 'id' | 'descricao' | 'motivo_cancelamento'>;
  /** Endereço que abre o compromisso. */
  para: string;
  comStatus?: boolean | undefined;
}

const MOLDURA =
  'flex gap-3 rounded-card border border-borda-sutil bg-fundo-superficie p-3.5 lg:min-h-23 lg:items-center lg:gap-6 lg:px-6 lg:py-5';
const LINHA = 'flex items-start gap-1.5 lg:gap-2';
const ICONE_DA_LINHA = 'mt-[3px] size-3.5 lg:mt-0.5 lg:size-4';

export function CartaoCompromisso({ compromisso, para, comStatus = false }: Props) {
  const { titulo, tipo, data, hora_inicio, hora_fim, local, status } = compromisso;
  const cancelado = status === 'cancelado';
  const risco = cancelado ? 'text-texto-secundario line-through' : 'text-texto-principal';
  return (
    <LinkDeJanela
      to={para}
      className={`group ${MOLDURA} transition duration-200 hover:-translate-y-0.5 hover:border-borda-controle active:translate-y-0 active:scale-99`}
    >
      <span className="flex w-18 shrink-0 flex-col gap-0.5 lg:w-32 lg:gap-0">
        <span className="tipo-rotulo text-texto-secundario">{diaDaSemana(data)}</span>
        <time dateTime={data} className={`tipo-numero ${risco}`}>
          {diaEMes(data)}
        </time>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-6">
        <span className="flex min-w-0 flex-col gap-1.5 lg:flex-1">
          <span className={`tipo-card break-words ${risco}`}>{titulo}</span>
          <span className="flex flex-col gap-0.5 tipo-apoio text-texto-secundario lg:flex-row lg:flex-wrap lg:gap-x-6">
            <span className={LINHA}>
              <Icone nome="relogio" className={ICONE_DA_LINHA} />
              <span className={cancelado ? 'line-through' : ''}>
                {formatarPeriodo(hora_inicio, hora_fim)}
              </span>
            </span>
            <span className={LINHA}>
              <Icone nome="local" className={ICONE_DA_LINHA} />
              <span className="min-w-0 break-words">{local}</span>
            </span>
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-2 lg:shrink-0">
          <TagDeTipo tipo={tipo} />
          {compromisso.exige_preparo && <SeloExigePreparo />}
          {cancelado && <TagCancelado />}
          {comStatus && !cancelado && (
            <span className="tipo-badge text-texto-secundario">Ativo</span>
          )}
        </span>
      </span>
      <Icone
        nome="direita"
        className="hidden size-4 text-texto-secundario transition-transform duration-200 group-hover:translate-x-1 lg:block"
      />
    </LinkDeJanela>
  );
}

/** Ocupa o lugar do cartão enquanto a agenda carrega. */
export function CartaoCarregando() {
  const barra = 'rounded-tag bg-fundo-elevado motion-safe:animate-pulse';
  return (
    <div aria-hidden="true" className={MOLDURA}>
      <span className="flex w-18 shrink-0 flex-col gap-1.5 lg:w-32">
        <span className={`h-4 w-8 ${barra}`} />
        <span className={`h-6 w-16 ${barra}`} />
      </span>
      <span className="flex flex-1 flex-col gap-2">
        <span className={`h-5 w-3/5 ${barra}`} />
        <span className={`h-4 w-2/5 ${barra}`} />
      </span>
    </div>
  );
}
