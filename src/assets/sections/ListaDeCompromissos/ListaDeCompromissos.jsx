import Icon from '../../components/Icon/Icon';
import Message from '../../components/Message/Message';
import { ModalLink } from '../../components/Modal/Modal';
import Tag, { CanceledTag, PrepTag } from '../../components/Tag/Tag';
import { agruparPorMes } from '../../../utils/compromissos';
import { diaDaSemana, diaEMes, formatarPeriodo, nomeDoMes } from '../../../utils/datas';

/** Cartões separados por mês, na ordem em que chegam. */
export default function ListaDeCompromissos({ compromissos, ...cartoes }) {
  return agruparPorMes(compromissos).map(({ mes, compromissos: doMes }) => (
    <section key={mes} className="flex flex-col gap-3 lg:flex-row lg:gap-8">
      <h2 className="animate-entrar tipo-secao lg:w-50 lg:shrink-0">{nomeDoMes(mes)}</h2>
      <CartoesDeCompromisso compromissos={doMes} {...cartoes} />
    </section>
  ));
}

/** A partir daqui os cartões entram juntos, para ninguém esperar a lista aparecer. */
const ULTIMO_ATRASO = 6;

export function CartoesDeCompromisso({ compromissos, endereco, comStatus }) {
  return (
    <ul className="flex min-w-0 flex-1 flex-col gap-3">
      {compromissos.map((compromisso, posicao) => (
        <li
          key={compromisso.id}
          className="animate-entrar"
          style={{ '--ordem': Math.min(posicao, ULTIMO_ATRASO) }}
        >
          <CartaoCompromisso
            compromisso={compromisso}
            para={endereco(compromisso)}
            comStatus={comStatus}
          />
        </li>
      ))}
    </ul>
  );
}

const MOLDURA =
  'flex gap-3 rounded-card border border-borda-sutil bg-fundo-superficie p-3.5 lg:min-h-23 lg:items-center lg:gap-6 lg:px-6 lg:py-5';
const LINHA = 'flex items-start gap-1.5 lg:gap-2';
const ICONE_DA_LINHA = 'mt-[3px] size-3.5 lg:mt-0.5 lg:size-4';

export function CartaoCompromisso({ compromisso, para, comStatus = false }) {
  const { titulo, tipo, data, hora_inicio, hora_fim, local, status } = compromisso;
  const cancelado = status === 'cancelado';
  const risco = cancelado ? 'text-texto-secundario line-through' : 'text-texto-principal';
  return (
    <ModalLink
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
              <Icon nome="relogio" className={ICONE_DA_LINHA} />
              <span className={cancelado ? 'line-through' : ''}>
                {formatarPeriodo(hora_inicio, hora_fim)}
              </span>
            </span>
            <span className={LINHA}>
              <Icon nome="local" className={ICONE_DA_LINHA} />
              <span className="min-w-0 break-words">{local ?? 'Local a confirmar'}</span>
            </span>
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-2 lg:shrink-0">
          <Tag tipo={tipo} />
          {compromisso.exige_preparo && <PrepTag />}
          {cancelado && <CanceledTag />}
          {comStatus && !cancelado && (
            <span className="tipo-badge text-texto-secundario">Ativo</span>
          )}
        </span>
      </span>
      <Icon
        nome="direita"
        className="hidden size-4 text-texto-secundario transition-transform duration-200 group-hover:translate-x-1 lg:block"
      />
    </ModalLink>
  );
}

/** Ocupa o lugar do cartão enquanto a agenda carrega. */
function CartaoCarregando() {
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

/** Mostra a espera e o erro de uma busca, e o conteúdo quando os dados chegam. */
export function Carregamento({ leitura, oQue, aoTentarDeNovo, children }) {
  if (leitura.situacao === 'carregando') {
    return (
      <div role="status" aria-label={`Carregando ${oQue}`} className="flex flex-col gap-3">
        <CartaoCarregando />
        <CartaoCarregando />
        <CartaoCarregando />
      </div>
    );
  }
  if (leitura.situacao === 'erro') {
    return (
      <Message aoTentarDeNovo={aoTentarDeNovo}>
        Não foi possível carregar {oQue}. Confira a internet e tente de novo.
      </Message>
    );
  }
  return children(leitura.dados);
}
