import { useRef } from 'react';
import { ErrorText } from '../../components/Message/Message';
import Button, { ButtonLink } from '../../components/Button/Button';
import { useCopy } from '../../components/CopyText/CopyText';
import Field from '../../components/Field/Field';
import { SideCard } from '../../components/Page/Page';
import { lerLink } from '../../../utils/repertorio';

export default function Cifra({ digitado, erro, podeMudar, aoMudar, aoCopiar }) {
  const campo = useRef(null);
  const { link } = lerLink(digitado);
  const { copiar, situacao } = useCopy(link, campo);
  const copiarLink = async () => {
    if (await copiar()) aoCopiar('Link copiado.');
  };

  if (!podeMudar && !link) return null;
  return (
    <SideCard titulo="Cifra Club">
      {podeMudar && (
        <Field
          ref={campo}
          rotulo="Link da lista (opcional)"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={digitado}
          erro={erro}
          onChange={(evento) => aoMudar(evento.target.value)}
        />
      )}
      {situacao === 'bloqueado' && (
        <ErrorText>
          O navegador bloqueou a cópia. O link já está selecionado: copie à mão.
        </ErrorText>
      )}
      <div className="flex gap-2 *:flex-1">
        {link ? (
          <ButtonLink variante="secundario" tamanho="compacto" icone="abrir" para={link} novaAba>
            Abrir
          </ButtonLink>
        ) : (
          <Button variante="secundario" tamanho="compacto" icone="abrir" disabled>
            Abrir
          </Button>
        )}
        <Button
          variante="secundario"
          tamanho="compacto"
          icone="copiar"
          disabled={!link}
          onClick={() => copiarLink()}
        >
          Copiar link
        </Button>
      </div>
    </SideCard>
  );
}
