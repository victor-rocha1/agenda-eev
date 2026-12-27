import type { ReactNode } from 'react';
import { Janela } from '../../componentes/Janela';
import { JanelaDeSaida } from '../../componentes/JanelaDeSaida';
import { FormularioDoCompromisso } from '../componentes/FormularioDoCompromisso';
import type { ControladorDoFormulario } from '../controladores/useControladorDoFormulario';

interface Props {
  titulo: string;
  controlador: ControladorDoFormulario;
  rotuloDeSalvar: string;
  antes?: ReactNode;
  depois?: ReactNode;
  aoFechar: () => void;
}

/** Janela do cadastro e da edição, que não fecha sem perguntar quando há mudanças. */
export function JanelaDoFormulario({
  titulo,
  controlador,
  rotuloDeSalvar,
  antes,
  depois,
  aoFechar,
}: Props) {
  const { mudancas } = controlador;
  return (
    <>
      <Janela titulo={titulo} aoFechar={aoFechar} podeFechar={() => mudancas.podeSair(aoFechar)}>
        {antes}
        <FormularioDoCompromisso controlador={controlador} rotuloDeSalvar={rotuloDeSalvar} />
        {depois}
      </Janela>
      <JanelaDeSaida
        oQueMudou="Você mudou este compromisso."
        mudancas={mudancas}
        salvando={controlador.salvando}
        aoSalvar={controlador.enviar}
      />
    </>
  );
}
