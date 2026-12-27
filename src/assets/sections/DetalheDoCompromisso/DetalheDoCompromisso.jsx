import { useRef } from 'react';
import { CopyButton, TextPreview, useCopy } from '../../components/CopyText/CopyText';
import Modal from '../../components/Modal/Modal';
import { InfoItem, InfoList, TextBlock } from '../../components/Page/Page';
import Tag, { CanceledTag } from '../../components/Tag/Tag';
import { formatarData, formatarPeriodo } from '../../../utils/datas';
import { textoDoCompromisso } from '../../../utils/whatsapp';

/** Só leitura. Ninguém edita um compromisso pela agenda pública. */
export default function DetalheDoCompromisso({ compromisso, aoFechar }) {
  const { titulo, tipo, data, hora_inicio, hora_fim, local, descricao } = compromisso;
  const cancelado = compromisso.status === 'cancelado';
  const texto = textoDoCompromisso(compromisso);
  const previa = useRef(null);
  const copia = useCopy(texto, previa);

  return (
    <Modal titulo={titulo} riscado={cancelado} aoFechar={aoFechar}>
      <div className="flex flex-wrap items-center gap-2">
        <Tag tipo={tipo} />
        {cancelado && <CanceledTag />}
      </div>
      <InfoList>
        <InfoItem icone="calendario">{formatarData(data)}</InfoItem>
        <InfoItem icone="relogio">{formatarPeriodo(hora_inicio, hora_fim)}</InfoItem>
        <InfoItem icone="local">{local ?? 'Local a confirmar'}</InfoItem>
      </InfoList>
      {cancelado && (
        <TextBlock titulo="Motivo do cancelamento" texto={compromisso.motivo_cancelamento} />
      )}
      <TextBlock titulo="Descrição" texto={descricao} />
      {copia.situacao === 'bloqueado' && <TextPreview texto={texto} ref={previa} />}
      <CopyButton variante="secundario" copia={copia}>
        Copiar este compromisso
      </CopyButton>
    </Modal>
  );
}
