import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { Girando } from './Girando';
import { Icone } from './Icone';
import type { NomeDoIcone } from './tracos';

interface Comum {
  rotulo: string;
  /** Diz como resolver. A borda vermelha nunca aparece sozinha. */
  erro?: string | undefined;
  /** Avisa sem impedir de salvar. */
  aviso?: string | undefined;
  carregando?: boolean;
}

/* O erro usa sombra interna de 2px para o texto não sair do lugar quando a borda engrossa. */
const CAIXA =
  'min-h-11 w-full appearance-none rounded-controle border border-borda-controle bg-fundo-base px-3 tipo-corpo text-texto-principal placeholder:text-texto-secundario disabled:cursor-not-allowed disabled:border-borda-sutil disabled:bg-fundo-elevado disabled:text-texto-secundario disabled:opacity-100 aria-invalid:border-estado-erro aria-invalid:shadow-[inset_0_0_0_1px_var(--estado-erro)] lg:min-h-12.5 lg:px-3.5';

export function Campo({
  rotulo,
  erro,
  aviso,
  carregando = false,
  icone,
  ...atributos
}: Comum & {
  /** Desenho no fim do campo de data ou de hora, no lugar do que vem do navegador. */
  icone?: NomeDoIcone;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'>) {
  const ids = useIds(erro ?? aviso, Boolean(erro));
  const final = carregando ? <Girando /> : icone && <Icone nome={icone} />;
  return (
    <Moldura rotulo={rotulo} erro={erro} aviso={aviso} ids={ids} final={final}>
      <input
        {...atributos}
        {...ids.campo}
        aria-busy={carregando || undefined}
        className={`${CAIXA} ${icone ? 'com-icone' : ''} ${carregando ? 'pr-10 lg:pr-10' : ''}`}
      />
    </Moldura>
  );
}

/** Começa com uma linha, como os outros campos, e cresce com o texto. */
export function CampoLongo({
  rotulo,
  erro,
  aviso,
  ...atributos
}: Omit<Comum, 'carregando'> &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'id'>) {
  const ids = useIds(erro ?? aviso, Boolean(erro));
  return (
    <Moldura rotulo={rotulo} erro={erro} aviso={aviso} ids={ids} final={null}>
      <textarea
        rows={1}
        {...atributos}
        {...ids.campo}
        className={`${CAIXA} block resize-none field-sizing-content py-2.5 lg:py-3`}
      />
    </Moldura>
  );
}

export function CampoSelecao({
  rotulo,
  erro,
  aviso,
  carregando = false,
  children,
  ...atributos
}: Comum & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'id'>) {
  const ids = useIds(erro ?? aviso, Boolean(erro));
  return (
    <Moldura
      rotulo={rotulo}
      erro={erro}
      aviso={aviso}
      ids={ids}
      final={carregando ? <Girando /> : <Icone nome="baixo" />}
    >
      <select
        {...atributos}
        {...ids.campo}
        aria-busy={carregando || undefined}
        className={`${CAIXA} truncate pr-9 lg:pr-9`}
      >
        {children}
      </select>
    </Moldura>
  );
}

function useIds(recado: string | undefined, comErro: boolean) {
  const id = useId();
  const idDoRecado = `${id}-recado`;
  return {
    idDoRecado,
    campo: {
      id,
      'aria-invalid': comErro || undefined,
      'aria-describedby': recado ? idDoRecado : undefined,
    },
  };
}

function Moldura({
  rotulo,
  erro,
  aviso,
  ids,
  final,
  children,
}: Pick<Comum, 'rotulo' | 'erro' | 'aviso'> & {
  ids: ReturnType<typeof useIds>;
  final: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 lg:gap-1.5">
      <label htmlFor={ids.campo.id} className="tipo-rotulo">
        {rotulo}
      </label>
      <div className="relative">
        {children}
        {final && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-texto-secundario lg:right-3.5">
            {final}
          </span>
        )}
      </div>
      {(erro ?? aviso) && (
        <p
          id={ids.idDoRecado}
          role={erro ? undefined : 'status'}
          className={`tipo-apoio ${erro ? 'text-estado-erro' : 'text-texto-secundario'}`}
        >
          {erro ?? aviso}
        </p>
      )}
    </div>
  );
}
