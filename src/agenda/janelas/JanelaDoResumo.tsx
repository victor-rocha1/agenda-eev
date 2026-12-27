import { useRef } from 'react';
import { Janela } from '../../componentes/Janela';
import { Opcoes } from '../../componentes/Opcoes';
import { BotaoDeCopiar } from '../../whatsapp/BotaoDeCopiar';
import { PreviaDoTexto } from '../../whatsapp/PreviaDoTexto';
import type { CompromissoPublico } from '../compromisso';
import { useControladorDoResumo } from '../controladores/useControladorDoResumo';

const PERIODOS = [
  { valor: '7', rotulo: '7 dias' },
  { valor: '30', rotulo: '30 dias' },
  { valor: 'tudo', rotulo: 'Tudo' },
] as const;

interface Props {
  /** Só compromissos públicos, mesmo quando quem copia é o admin. */
  compromissos: readonly CompromissoPublico[];
  agora: Date;
  aoFechar: () => void;
}

export function JanelaDoResumo({ compromissos, agora, aoFechar }: Props) {
  const previa = useRef<HTMLDivElement>(null);
  const { periodo, mudarPeriodo, texto, copia } = useControladorDoResumo(
    compromissos,
    agora,
    previa,
  );
  return (
    <Janela titulo="Resumo para WhatsApp" aoFechar={aoFechar}>
      <p className="tipo-apoio text-texto-secundario">
        Confira o texto, copie e cole no grupo. Nada é enviado automaticamente.
      </p>
      <Opcoes
        rotulo="Período"
        larguraTotal
        opcoes={PERIODOS}
        valor={periodo}
        aoMudar={mudarPeriodo}
      />
      {texto ? (
        <PreviaDoTexto texto={texto} ref={previa} />
      ) : (
        <p className="rounded-grupo border border-borda-sutil bg-fundo-base p-4 tipo-apoio text-texto-secundario">
          Nenhum compromisso neste período.
        </p>
      )}
      <BotaoDeCopiar variante="principal" copia={copia} desligado={!texto}>
        Copiar texto
      </BotaoDeCopiar>
    </Janela>
  );
}
