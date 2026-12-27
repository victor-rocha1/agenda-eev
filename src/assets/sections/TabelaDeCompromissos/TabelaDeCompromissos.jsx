import Icon from '../../components/Icon/Icon';
import Message from '../../components/Message/Message';
import { ModalLink } from '../../components/Modal/Modal';
import Tag, { CanceledTag, PrepTag } from '../../components/Tag/Tag';
import { CartoesDeCompromisso } from '../ListaDeCompromissos/ListaDeCompromissos';
import { quemVe } from '../../../utils/compromissos';
import { formatarData, formatarPeriodo } from '../../../utils/datas';
import { enderecoDe } from '../../../utils/enderecos';

/** Primeiro o que vem pela frente. O que já passou fica embaixo, para ainda dar para corrigir. */
export default function TabelaDeCompromissos({ futuros, anteriores }) {
  if (futuros.length + anteriores.length === 0) {
    return <Message>Nenhum compromisso com esses filtros</Message>;
  }
  return (
    <>
      {futuros.length > 0 && <Lista nome="Próximos compromissos" compromissos={futuros} />}
      {anteriores.length > 0 && (
        <section className="flex flex-col gap-3 lg:gap-4">
          <h2 className="animate-entrar tipo-secao">Anteriores</h2>
          <Lista nome="Compromissos anteriores" compromissos={anteriores} />
        </section>
      )}
    </>
  );
}

function Lista({ nome, compromissos }) {
  return (
    <>
      <div className="xl:hidden">
        <CartoesDeCompromisso
          compromissos={compromissos}
          endereco={({ id }) => enderecoDe('edicao', id)}
          comStatus
        />
      </div>
      <Tabela nome={nome} compromissos={compromissos} />
    </>
  );
}

const COLUNAS = ['Data', 'Compromisso', 'Horário', 'Local', 'Tipo', 'Quem vê', 'Status', 'Editar'];

/* As larguras são as do Figma. Em tela menor que a dele, elas encolhem na mesma proporção. */
const LINHA =
  'grid grid-cols-[110fr_232fr_130fr_170fr_140fr_180fr_120fr_44px] items-center gap-4 px-5 py-2.5';

/**
 * Tabela do computador. A linha inteira abre a edição. Por isso ela é uma grade, e não uma linha de
 * tabela do navegador, que não segura um link do tamanho dela em todos eles.
 */
function Tabela({ nome, compromissos }) {
  return (
    <div
      role="table"
      aria-label={nome}
      className="animate-entrar hidden overflow-hidden rounded-card border border-borda-sutil bg-fundo-superficie xl:block"
    >
      <div role="row" className={`${LINHA} bg-fundo-elevado tipo-rotulo text-texto-secundario`}>
        {COLUNAS.map((coluna) => (
          <span
            key={coluna}
            role="columnheader"
            className={coluna === 'Editar' ? 'sr-only' : undefined}
          >
            {coluna}
          </span>
        ))}
      </div>
      {compromissos.map((compromisso) => (
        <Linha key={compromisso.id} compromisso={compromisso} />
      ))}
    </div>
  );
}

function Linha({ compromisso }) {
  const { id, titulo, tipo, data, hora_inicio, hora_fim, local, exige_preparo } = compromisso;
  const cancelado = compromisso.status === 'cancelado';
  const principal = cancelado ? 'text-texto-secundario line-through' : '';
  const apoio = 'tipo-apoio text-texto-secundario';
  return (
    <div
      role="row"
      className={`${LINHA} relative border-t border-borda-sutil transition-colors duration-200 hover:bg-fundo-elevado`}
    >
      <Celula className={`tipo-forte ${principal}`}>{formatarData(data)}</Celula>
      <Celula className="flex flex-col gap-0.5">
        <span className={`tipo-forte ${principal}`}>{titulo}</span>
        {exige_preparo && <PrepTag />}
      </Celula>
      <Celula className={`${apoio} ${cancelado ? 'line-through' : ''}`}>
        {hora_inicio ? formatarPeriodo(hora_inicio, hora_fim) : 'A confirmar'}
      </Celula>
      <Celula className={apoio}>{local ?? 'A confirmar'}</Celula>
      <Celula className="flex">
        <Tag tipo={tipo} />
      </Celula>
      <Celula className="tipo-apoio">{quemVe(compromisso)}</Celula>
      <Celula className="flex tipo-apoio">{cancelado ? <CanceledTag /> : 'Ativo'}</Celula>
      <Celula>
        <ModalLink
          to={enderecoDe('edicao', id)}
          aria-label={`Editar ${titulo}, ${formatarData(data)}`}
          className="flex size-11 items-center justify-center rounded-controle after:absolute after:inset-0"
        >
          <Icon nome="editar" className="size-4.5" />
        </ModalLink>
      </Celula>
    </div>
  );
}

function Celula({ className = '', children }) {
  return (
    <div role="cell" className={`min-w-0 break-words ${className}`}>
      {children}
    </div>
  );
}
