import { useRef } from 'react';
import { Botao, LinkBotao } from '../../componentes/Botao';
import { Campo } from '../../componentes/Campo';
import { useCopia } from '../../whatsapp/useCopia';
import { Cartao } from '../componentes/Cartao';
import { lerLink } from '../link';

interface Props {
  digitado: string;
  erro: string | undefined;
  aoMudar: (digitado: string) => void;
  aoCopiar: (confirmacao: string) => void;
}

export function SecaoDaCifra({ digitado, erro, aoMudar, aoCopiar }: Props) {
  const campo = useRef<HTMLInputElement>(null);
  const { link } = lerLink(digitado);
  const { copiar, situacao } = useCopia(link, campo);
  const copiarLink = async () => {
    if (await copiar()) aoCopiar('Link copiado.');
  };

  return (
    <Cartao titulo="Cifra Club">
      <Campo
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
      {situacao === 'bloqueado' && (
        <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
          O navegador bloqueou a cópia. O link já está selecionado: copie à mão.
        </p>
      )}
      <div className="flex gap-2 *:flex-1">
        {link ? (
          <LinkBotao variante="secundario" tamanho="compacto" icone="abrir" para={link} novaAba>
            Abrir
          </LinkBotao>
        ) : (
          <Botao variante="secundario" tamanho="compacto" icone="abrir" disabled>
            Abrir
          </Botao>
        )}
        <Botao
          variante="secundario"
          tamanho="compacto"
          icone="copiar"
          disabled={!link}
          onClick={() => void copiarLink()}
        >
          Copiar link
        </Botao>
      </div>
    </Cartao>
  );
}
