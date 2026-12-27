import { useId } from 'react';
import { SelectField } from '../Field/Field';
import Icon from '../Icon/Icon';

export function Options({ rotulo, opcoes, valor, aoMudar, larguraTotal = false, emGrade = false }) {
  const caixa = emGrade
    ? 'grid grid-cols-3 border-borda-controle bg-fundo-base'
    : 'flex flex-wrap border-borda-sutil bg-fundo-superficie';
  return (
    <div
      role="group"
      aria-label={rotulo}
      className={`${caixa} gap-0.5 rounded-grupo border p-1 ${larguraTotal || emGrade ? '' : 'lg:w-fit'}`}
    >
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          disabled={opcao.desligada}
          aria-pressed={opcao.valor === valor}
          onClick={() => aoMudar(opcao.valor)}
          className={`toque flex min-h-9 flex-1 items-center justify-center rounded-controle tipo-rotulo text-texto-secundario transition duration-200 enabled:active:scale-97 enabled:not-aria-pressed:hover:text-texto-principal disabled:cursor-not-allowed disabled:text-borda-controle aria-pressed:bg-selecao-fundo aria-pressed:text-selecao-texto lg:min-h-11 ${emGrade ? 'px-0.5 text-center' : 'px-2.5 lg:px-3.5'} ${larguraTotal || emGrade ? '' : 'lg:flex-none'}`}
        >
          {opcao.rotulo}
        </button>
      ))}
    </div>
  );
}

/** Uma lista que abre no celular, e as opções lado a lado no computador. */
export function Filter({ rotulo, opcoes, valor, aoMudar }) {
  return (
    <>
      <div className="flex-1 lg:hidden">
        <SelectField
          rotulo={rotulo}
          value={valor}
          onChange={(evento) => aoMudar(evento.target.value)}
        >
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="hidden lg:block">
        <Options rotulo={rotulo} opcoes={opcoes} valor={valor} aoMudar={aoMudar} />
      </div>
    </>
  );
}

/* O controle do navegador fica invisível por cima do desenho, e o teclado e o leitor de tela usam ele. */
const CONTROLE =
  'peer absolute inset-0 size-full cursor-pointer appearance-none focus-visible:outline-none';
const FOCO =
  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--foco,var(--texto-principal))';

/** Com "soCaixa", o rótulo fica só para o leitor de tela, como em uma tabela. */
export function Checkbox({ rotulo, marcado, aoMudar, soCaixa = false, disabled = false }) {
  return (
    <label
      className={`flex w-fit cursor-pointer items-center gap-2.5 has-disabled:cursor-not-allowed has-disabled:opacity-50 ${soCaixa ? 'toque' : 'relative h-11'}`}
    >
      <input
        type="checkbox"
        checked={marcado}
        disabled={disabled}
        onChange={(evento) => aoMudar(evento.target.checked)}
        className={CONTROLE}
      />
      <Caixa marcada={marcado} className={FOCO} />
      <span className={soCaixa ? 'sr-only' : 'tipo-rotulo'}>{rotulo}</span>
    </label>
  );
}

/** Liga e desliga, com uma linha que explica o que muda. */
export function Switch({ rotulo, explicacao, marcado, aoMudar }) {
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

/** Uma escolha entre poucas, cada uma com a sua explicação. */
export function RadioGroup({ valor, aoMudar, ...grupo }) {
  return (
    <CardGroup
      {...grupo}
      tipo="radio"
      estaMarcada={(opcao) => opcao === valor}
      aoTocar={(opcao) => aoMudar(opcao)}
    />
  );
}

/** Dá para marcar mais de uma, ou nenhuma. "aoMudar" recebe a lista inteira, na ordem das opções. */
export function CheckboxGroup({ valores, aoMudar, ...grupo }) {
  const trocar = (tocada) =>
    grupo.opcoes
      .map(({ valor }) => valor)
      .filter((valor) => valores.includes(valor) !== (valor === tocada));
  return (
    <CardGroup
      {...grupo}
      tipo="checkbox"
      estaMarcada={(opcao) => valores.includes(opcao)}
      aoTocar={(opcao) => aoMudar(trocar(opcao))}
    />
  );
}

function CardGroup({ rotulo, explicacao, opcoes, erro, tipo, estaMarcada, aoTocar }) {
  const id = useId();
  return (
    <fieldset
      aria-describedby={erro ? `${id}-erro` : undefined}
      className="animate-entrar flex flex-col gap-2"
    >
      <legend className="mb-2 tipo-rotulo">{rotulo}</legend>
      {explicacao && <p className="mb-1 tipo-apoio text-texto-secundario">{explicacao}</p>}
      {opcoes.map((opcao) => {
        const marcada = estaMarcada(opcao.valor);
        return (
          <label
            key={opcao.rotulo}
            className={`relative flex cursor-pointer gap-3 rounded-grupo border bg-fundo-base px-3.5 py-3 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-texto-principal ${marcada ? 'border-texto-principal' : erro ? 'border-estado-erro' : 'border-borda-controle'}`}
          >
            <input
              type={tipo}
              name={id}
              checked={marcada}
              data-invalido={erro ? true : undefined}
              onChange={() => aoTocar(opcao.valor)}
              className={CONTROLE}
            />
            {tipo === 'radio' ? <Bolinha marcada={marcada} /> : <Caixa marcada={marcada} />}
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

function Bolinha({ marcada }) {
  return (
    <span
      className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${marcada ? 'border-texto-principal' : 'border-borda-controle'}`}
    >
      <span
        className={`size-3 rounded-full bg-texto-principal transition-transform duration-200 ${marcada ? '' : 'scale-0'}`}
      />
    </span>
  );
}

function Caixa({ marcada, className = '' }) {
  return (
    <span
      className={`flex size-6 shrink-0 items-center justify-center rounded-tag border transition duration-200 ${marcada ? 'border-texto-principal bg-texto-principal text-texto-invertido' : 'border-borda-controle bg-fundo-base text-transparent'} ${className}`}
    >
      <Icon nome="check" />
    </span>
  );
}
