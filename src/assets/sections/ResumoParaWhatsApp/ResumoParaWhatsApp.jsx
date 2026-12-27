import { useRef, useState } from 'react';
import { Options } from '../../components/Choice/Choice';
import { CopyButton, TextPreview, useCopy } from '../../components/CopyText/CopyText';
import Modal from '../../components/Modal/Modal';
import { textoDaAgenda } from '../../../utils/whatsapp';

const PERIODOS = [
  { valor: '7', rotulo: '7 dias' },
  { valor: '30', rotulo: '30 dias' },
  { valor: 'tudo', rotulo: 'Tudo' },
];

export default function ResumoParaWhatsApp({ titulo, compromissos, agora, aoFechar }) {
  const previa = useRef(null);
  const { periodo, mudarPeriodo, texto, copia } = useResumo({
    titulo,
    compromissos,
    agora,
    previa,
  });
  return (
    <Modal titulo="Resumo para WhatsApp" aoFechar={aoFechar}>
      <p className="tipo-apoio text-texto-secundario">
        Confira o texto, copie e cole no grupo. Nada é enviado automaticamente.
      </p>
      <Options
        rotulo="Período"
        larguraTotal
        opcoes={PERIODOS}
        valor={periodo}
        aoMudar={mudarPeriodo}
      />
      {texto ? (
        <TextPreview texto={texto} ref={previa} />
      ) : (
        <p className="rounded-grupo border border-borda-sutil bg-fundo-base p-4 tipo-apoio text-texto-secundario">
          Nenhum compromisso neste período.
        </p>
      )}
      <CopyButton variante="principal" copia={copia} desligado={!texto}>
        Copiar texto
      </CopyButton>
    </Modal>
  );
}

/** Período escolhido, texto do resumo e cópia. */
function useResumo({ titulo, compromissos, agora, previa }) {
  const [periodo, setPeriodo] = useState('7');
  const texto = textoDaAgenda(compromissos, periodo, agora, titulo);
  const { recomecar, ...copia } = useCopy(texto, previa);

  return {
    periodo,
    mudarPeriodo: (novo) => {
      setPeriodo(novo);
      recomecar();
    },
    texto,
    copia,
  };
}
