import { useRef } from 'react';
import { BlocoDeTexto, Dado, ListaDeDados } from '../../componentes/Detalhes';
import { Janela } from '../../componentes/Janela';
import { TagCancelado, TagDeTipo } from '../../componentes/Tag';
import { formatarData, formatarPeriodo } from '../../datas/brasilia';
import { BotaoDeCopiar } from '../../whatsapp/BotaoDeCopiar';
import { PreviaDoTexto } from '../../whatsapp/PreviaDoTexto';
import { textoDoCompromisso } from '../../whatsapp/textos';
import { useCopia } from '../../whatsapp/useCopia';
import type { CompromissoPublico } from '../compromisso';

interface Props {
  compromisso: CompromissoPublico;
  aoFechar: () => void;
}

/** Só leitura. Ninguém edita um compromisso pela agenda pública. */
export function JanelaDoCompromisso({ compromisso, aoFechar }: Props) {
  const { titulo, tipo, data, hora_inicio, hora_fim, local, descricao } = compromisso;
  const cancelado = compromisso.status === 'cancelado';
  const texto = textoDoCompromisso(compromisso);
  const previa = useRef<HTMLDivElement>(null);
  const copia = useCopia(texto, previa);

  return (
    <Janela titulo={titulo} riscado={cancelado} aoFechar={aoFechar}>
      <div className="flex flex-wrap items-center gap-2">
        <TagDeTipo tipo={tipo} />
        {cancelado && <TagCancelado />}
      </div>
      <ListaDeDados>
        <Dado icone="calendario">{formatarData(data)}</Dado>
        <Dado icone="relogio">{formatarPeriodo(hora_inicio, hora_fim)}</Dado>
        <Dado icone="local">{local}</Dado>
      </ListaDeDados>
      {cancelado && (
        <BlocoDeTexto titulo="Motivo do cancelamento" texto={compromisso.motivo_cancelamento} />
      )}
      <BlocoDeTexto titulo="Descrição" texto={descricao} />
      {copia.situacao === 'bloqueado' && <PreviaDoTexto texto={texto} ref={previa} />}
      <BotaoDeCopiar variante="secundario" copia={copia}>
        Copiar este compromisso
      </BotaoDeCopiar>
    </Janela>
  );
}
