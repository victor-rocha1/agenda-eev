import { useId } from 'react';
import { Icone } from './Icone';

interface Props {
  rotulo: string;
  marcado: boolean;
  aoMudar: (marcado: boolean) => void;
}

/* O controle do navegador fica invisível por cima do desenho, e o teclado e o leitor de tela usam ele. */
const CONTROLE =
  'peer absolute inset-0 size-full cursor-pointer appearance-none focus-visible:outline-none';
const FOCO =
  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--foco,var(--texto-principal))';

export function CaixaDeSelecao({ rotulo, marcado, aoMudar }: Props) {
  return (
    <label className="relative flex h-11 w-fit cursor-pointer items-center gap-2.5">
      <input
        type="checkbox"
        checked={marcado}
        onChange={(evento) => aoMudar(evento.target.checked)}
        className={CONTROLE}
      />
      <span
        className={`flex size-6 items-center justify-center rounded-tag border transition duration-200 ${FOCO} ${marcado ? 'border-texto-principal bg-texto-principal text-texto-invertido' : 'border-borda-controle bg-fundo-base text-transparent'}`}
      >
        <Icone nome="check" />
      </span>
      <span className="tipo-rotulo">{rotulo}</span>
    </label>
  );
}

/** Liga e desliga, com uma linha que explica o que muda. */
export function Chave({ rotulo, explicacao, marcado, aoMudar }: Props & { explicacao: string }) {
  const id = useId();
  return (
    <label className="relative flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        role="switch"
        aria-checked={marcado}
        aria-describedby={id}
        checked={marcado}
        onChange={(evento) => aoMudar(evento.target.checked)}
        className={CONTROLE}
      />
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="tipo-rotulo">{rotulo}</span>
        <span id={id} className="tipo-apoio text-texto-secundario">
          {explicacao}
        </span>
      </span>
      <span
        className={`flex h-7 w-12 rounded-full p-1 transition-colors duration-200 ${FOCO} ${marcado ? 'bg-texto-principal' : 'bg-borda-controle'}`}
      >
        <span
          className={`size-5 rounded-full transition-transform duration-200 ${marcado ? 'translate-x-5 bg-texto-invertido' : 'bg-texto-sobre-vermelho'}`}
        />
      </span>
    </label>
  );
}

interface EscolhaProps<T extends string> {
  rotulo: string;
  opcoes: readonly { valor: T; rotulo: string; explicacao: string }[];
  valor: T | null;
  erro?: string | undefined;
  aoMudar: (valor: T) => void;
}

/** Uma escolha entre poucas, cada uma com a sua explicação. */
export function Escolha<T extends string>({
  rotulo,
  opcoes,
  valor,
  erro,
  aoMudar,
}: EscolhaProps<T>) {
  const id = useId();
  return (
    <fieldset
      aria-describedby={erro ? `${id}-erro` : undefined}
      className="animate-entrar flex flex-col gap-2"
    >
      <legend className="mb-2 tipo-rotulo">{rotulo}</legend>
      {opcoes.map((opcao) => {
        const marcada = opcao.valor === valor;
        return (
          <label
            key={opcao.valor}
            className={`relative flex cursor-pointer gap-3 rounded-grupo border bg-fundo-base px-3.5 py-3 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-texto-principal ${marcada ? 'border-texto-principal' : erro ? 'border-estado-erro' : 'border-borda-controle'}`}
          >
            <input
              type="radio"
              name={id}
              checked={marcada}
              data-invalido={erro ? true : undefined}
              onChange={() => aoMudar(opcao.valor)}
              className={CONTROLE}
            />
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${marcada ? 'border-texto-principal' : 'border-borda-controle'}`}
            >
              <span
                className={`size-3 rounded-full bg-texto-principal transition-transform duration-200 ${marcada ? '' : 'scale-0'}`}
              />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="tipo-forte">{opcao.rotulo}</span>
              <span className="tipo-apoio text-texto-secundario">{opcao.explicacao}</span>
            </span>
          </label>
        );
      })}
      {erro && (
        <p id={`${id}-erro`} className="tipo-apoio text-estado-erro">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
