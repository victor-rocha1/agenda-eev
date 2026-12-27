import type { ReactNode } from 'react';
import { Icone } from '../../componentes/Icone';
import { LinkDeJanela } from '../../componentes/LinkDeJanela';
import { SeloExigePreparo, TagCancelado, TagDeTipo } from '../../componentes/Tag';
import type { Compromisso } from '../../compromissos/compromisso';
import { quemVe } from '../../compromissos/visibilidade';
import { formatarData, formatarPeriodo } from '../../datas/brasilia';
import { enderecoDe } from '../../enderecos';

const COLUNAS = ['Data', 'Compromisso', 'Horário', 'Local', 'Tipo', 'Quem vê', 'Status', 'Editar'];

/* As larguras são as do Figma. Em tela menor que a dele, elas encolhem na mesma proporção. */
const LINHA =
  'grid grid-cols-[110fr_232fr_130fr_170fr_140fr_180fr_120fr_44px] items-center gap-4 px-5 py-2.5';

interface Props {
  nome: string;
  compromissos: readonly Compromisso[];
}

/**
 * Tabela do computador. A linha inteira abre a edição. Por isso ela é uma grade, e não uma linha de
 * tabela do navegador, que não segura um link do tamanho dela em todos eles.
 */
export function TabelaDeCompromissos({ nome, compromissos }: Props) {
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

function Linha({ compromisso }: { compromisso: Compromisso }) {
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
        {exige_preparo && <SeloExigePreparo />}
      </Celula>
      <Celula className={`${apoio} ${cancelado ? 'line-through' : ''}`}>
        {formatarPeriodo(hora_inicio, hora_fim)}
      </Celula>
      <Celula className={apoio}>{local}</Celula>
      <Celula className="flex">
        <TagDeTipo tipo={tipo} />
      </Celula>
      <Celula className="tipo-apoio">{quemVe(compromisso)}</Celula>
      <Celula className="flex tipo-apoio">{cancelado ? <TagCancelado /> : 'Ativo'}</Celula>
      <Celula>
        <LinkDeJanela
          to={enderecoDe('edicao', id)}
          aria-label={`Editar ${titulo}, ${formatarData(data)}`}
          className="flex size-11 items-center justify-center rounded-controle after:absolute after:inset-0"
        >
          <Icone nome="editar" className="size-4.5" />
        </LinkDeJanela>
      </Celula>
    </div>
  );
}

function Celula({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div role="cell" className={`min-w-0 break-words ${className}`}>
      {children}
    </div>
  );
}
