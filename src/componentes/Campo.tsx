import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { Girando } from './Girando';
import { Icone } from './Icone';

interface Comum {
  rotulo: string;
  /** Diz como resolver. A borda vermelha nunca aparece sozinha. */
  erro?: string;
  carregando?: boolean;
}

/* O erro usa sombra interna de 2px para o texto não sair do lugar quando a borda engrossa. */
const CAIXA =
  'h-11 w-full appearance-none rounded-controle border border-borda-controle bg-fundo-base px-3 tipo-corpo text-texto-principal placeholder:text-texto-secundario disabled:cursor-not-allowed disabled:border-borda-sutil disabled:bg-fundo-elevado disabled:text-texto-secundario disabled:opacity-100 aria-invalid:border-estado-erro aria-invalid:shadow-[inset_0_0_0_1px_var(--estado-erro)] lg:h-12.5 lg:px-3.5';

export function Campo({
  rotulo,
  erro,
  carregando = false,
  ...atributos
}: Comum & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'>) {
  const ids = useIds(erro);
  return (
    <Moldura rotulo={rotulo} erro={erro} ids={ids} final={carregando && <Girando />}>
      <input
        {...atributos}
        {...ids.campo}
        aria-busy={carregando || undefined}
        className={`${CAIXA} ${carregando ? 'pr-10 lg:pr-10' : ''}`}
      />
    </Moldura>
  );
}

export function CampoSelecao({
  rotulo,
  erro,
  carregando = false,
  children,
  ...atributos
}: Comum & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'id'>) {
  const ids = useIds(erro);
  return (
    <Moldura
      rotulo={rotulo}
      erro={erro}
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

function useIds(erro: string | undefined) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  return {
    idDoErro,
    campo: {
      id,
      'aria-invalid': erro ? true : undefined,
      'aria-describedby': erro ? idDoErro : undefined,
    },
  };
}

function Moldura({
  rotulo,
  erro,
  ids,
  final,
  children,
}: Pick<Comum, 'rotulo' | 'erro'> & {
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
      {erro && (
        <p id={ids.idDoErro} className="tipo-apoio text-estado-erro">
          {erro}
        </p>
      )}
    </div>
  );
}
