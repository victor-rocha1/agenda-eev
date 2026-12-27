import { useEffect, useRef } from 'react';
import Button from '../Button/Button';
import { ErrorText } from '../Message/Message';
import Modal, { UnsavedModal, useModal } from '../Modal/Modal';

/**
 * Janela de cadastro. Fecha quando salva, e pergunta antes de perder mudanças. "controlador" é o que
 * useFormulario devolve, "children" são os campos, e "antes" e "depois" ficam fora do formulário.
 */
export default function FormModal({
  titulo,
  controlador,
  rotuloDeSalvar,
  oQueMudou,
  antes,
  depois,
  aoFechar,
  children,
}) {
  const { mudancas } = controlador;
  return (
    <>
      <Modal titulo={titulo} aoFechar={aoFechar} podeFechar={() => mudancas.podeSair(aoFechar)}>
        {antes}
        <Form controlador={controlador} rotuloDeSalvar={rotuloDeSalvar}>
          {children}
        </Form>
        {depois}
      </Modal>
      <UnsavedModal
        oQueMudou={oQueMudou}
        mudancas={mudancas}
        salvando={controlador.salvando}
        aoSalvar={controlador.enviar}
      />
    </>
  );
}

function Form({ controlador, rotuloDeSalvar, children }) {
  const { fechar } = useModal();
  const formulario = useRef(null);

  // Leva a pessoa ao primeiro campo com erro.
  useEffect(() => {
    if (Object.keys(controlador.erros).length > 0) {
      formulario.current?.querySelector('[aria-invalid="true"], [data-invalido]')?.focus();
    }
    // Só depois de tentar salvar. Corrigir um campo não pode tirar o foco dele.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlador.tentativas]);

  const enviar = async (evento) => {
    evento.preventDefault();
    if (await controlador.enviar()) fechar();
  };

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={(evento) => enviar(evento)}
      className="flex flex-col gap-5"
    >
      {children}
      {controlador.erroAoSalvar && <ErrorText>{controlador.erroAoSalvar}</ErrorText>}
      <Button type="submit" larguraTotal carregando={controlador.salvando}>
        {rotuloDeSalvar}
      </Button>
    </form>
  );
}
