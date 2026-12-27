import { Botao } from '../componentes/Botao';
import { MensagemRapida } from '../componentes/MensagemRapida';
import type { Copia } from './useCopia';

interface Props {
  children: string;
  variante: 'principal' | 'secundario';
  copia: Copia;
  desligado?: boolean;
}

/** Botão de copiar com a confirmação e o aviso de bloqueio. */
export function BotaoDeCopiar({ children, variante, copia, desligado }: Props) {
  const copiado = copia.situacao === 'copiado';
  return (
    <>
      {copia.situacao === 'bloqueado' && (
        <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
          O navegador bloqueou a cópia. O texto acima já está selecionado: copie à mão.
        </p>
      )}
      <Botao
        larguraTotal
        disabled={desligado}
        variante={copiado ? 'secundario' : variante}
        icone={copiado ? 'check' : 'copiar'}
        onClick={() => void copia.copiar()}
      >
        {copiado ? 'Texto copiado' : children}
      </Botao>
      <MensagemRapida visivel={copiado}>Texto copiado. Agora é só colar no grupo.</MensagemRapida>
    </>
  );
}
