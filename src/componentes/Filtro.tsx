import { CampoSelecao } from './Campo';
import { Opcoes } from './Opcoes';

interface Props<T extends string> {
  rotulo: string;
  opcoes: readonly { valor: T; rotulo: string }[];
  valor: T;
  aoMudar: (valor: T) => void;
}

/** Uma lista que abre no celular, e as opções lado a lado no computador. */
export function Filtro<T extends string>({ rotulo, opcoes, valor, aoMudar }: Props<T>) {
  return (
    <>
      <div className="flex-1 lg:hidden">
        <CampoSelecao
          rotulo={rotulo}
          value={valor}
          onChange={(evento) => aoMudar(evento.target.value as T)}
        >
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </CampoSelecao>
      </div>
      <div className="hidden lg:block">
        <Opcoes rotulo={rotulo} opcoes={opcoes} valor={valor} aoMudar={aoMudar} />
      </div>
    </>
  );
}
