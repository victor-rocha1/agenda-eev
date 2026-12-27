import { useEffect, useRef } from 'react';
import { ErrorText } from '../../components/Message/Message';
import Button from '../../components/Button/Button';
import { Options, RadioGroup, Switch } from '../../components/Choice/Choice';
import Field, { LongField } from '../../components/Field/Field';
import Modal, { UnsavedModal, useModal } from '../../components/Modal/Modal';
import { OPCOES_DE_TIPO } from '../../components/Tag/Tag';
import useFormulario from './useFormulario';
import { criarCompromisso } from '../../../data/compromissos';
import { explicarTipo, PARTICIPANTES, QUEM_VE_A_MISSA } from '../../../utils/compromissos';
import { trocarTipo } from '../../../utils/formulario';

export default function FormularioDeCompromisso({ inicial, aoSalvar, aoFechar }) {
  const controlador = useFormulario({
    inicial,
    salvar: async (dados) => {
      await criarCompromisso(dados);
      aoSalvar('Compromisso salvo.');
    },
  });
  return (
    <JanelaDoFormulario
      titulo="Novo compromisso"
      controlador={controlador}
      rotuloDeSalvar="Salvar compromisso"
      aoFechar={aoFechar}
    />
  );
}

/** Janela do cadastro e da edição, que não fecha sem perguntar quando há mudanças. */
export function JanelaDoFormulario({
  titulo,
  controlador,
  rotuloDeSalvar,
  antes,
  depois,
  aoFechar,
}) {
  const { mudancas } = controlador;
  return (
    <>
      <Modal titulo={titulo} aoFechar={aoFechar} podeFechar={() => mudancas.podeSair(aoFechar)}>
        {antes}
        <Campos controlador={controlador} rotuloDeSalvar={rotuloDeSalvar} />
        {depois}
      </Modal>
      <UnsavedModal
        oQueMudou="Você mudou este compromisso."
        mudancas={mudancas}
        salvando={controlador.salvando}
        aoSalvar={controlador.enviar}
      />
    </>
  );
}

/** Campos do cadastro e da edição. Fecha a janela quando salva. */
function Campos({ controlador, rotuloDeSalvar }) {
  const { rascunho, mudar, erros, avisos } = controlador;
  const { fechar } = useModal();
  const formulario = useRef(null);

  // Leva a pessoa ao primeiro campo com erro.
  useEffect(() => {
    if (Object.keys(erros).length > 0) {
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
      <Field
        rotulo="Título"
        placeholder="Ex.: Missa da Juventude"
        value={rascunho.titulo}
        erro={erros.titulo}
        onChange={(evento) => mudar({ titulo: evento.target.value })}
      />

      <div className="flex flex-col gap-2">
        <span className="tipo-rotulo">Tipo de compromisso</span>
        <Options
          rotulo="Tipo de compromisso"
          emGrade
          opcoes={OPCOES_DE_TIPO}
          valor={rascunho.tipo}
          aoMudar={(tipo) => mudar(trocarTipo(rascunho, tipo))}
        />
        <p role="status" className="tipo-apoio text-texto-secundario">
          {explicarTipo(rascunho.tipo)}
          {avisos.tipo && <span className="mt-1 block text-texto-principal">{avisos.tipo}</span>}
        </p>
      </div>

      {rascunho.tipo === 'missa' && (
        <RadioGroup
          rotulo="Quem vê"
          opcoes={QUEM_VE_A_MISSA}
          valor={rascunho.participantes}
          aoMudar={(participantes) => mudar({ participantes })}
        />
      )}
      {rascunho.tipo === 'reuniao' && (
        <RadioGroup
          rotulo="Quem participa"
          opcoes={PARTICIPANTES}
          valor={rascunho.participantes}
          erro={erros.participantes}
          aoMudar={(participantes) => mudar({ participantes })}
        />
      )}

      <Field
        rotulo="Data"
        type="date"
        icone="calendario"
        value={rascunho.data}
        erro={erros.data}
        aviso={avisos.data}
        onChange={(evento) => mudar({ data: evento.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field
          rotulo="Início (opcional)"
          type="time"
          icone="relogio"
          value={rascunho.hora_inicio}
          erro={erros.hora_inicio}
          onChange={(evento) => mudar({ hora_inicio: evento.target.value })}
        />
        <Field
          rotulo="Fim (opcional)"
          type="time"
          icone="relogio"
          value={rascunho.hora_fim}
          aviso={avisos.hora_fim}
          onChange={(evento) => mudar({ hora_fim: evento.target.value })}
        />
      </div>
      <Field
        rotulo="Local (opcional)"
        placeholder="Onde vai acontecer"
        value={rascunho.local}
        onChange={(evento) => mudar({ local: evento.target.value })}
      />
      <LongField
        rotulo="Descrição (opcional)"
        placeholder="O que as pessoas precisam saber"
        value={rascunho.descricao}
        onChange={(evento) => mudar({ descricao: evento.target.value })}
      />
      <Switch
        rotulo="Exige preparo"
        explicacao="Só a equipe vê esta marcação."
        marcado={rascunho.exige_preparo}
        aoMudar={(exige_preparo) => mudar({ exige_preparo })}
      />

      {controlador.erroAoSalvar && <ErrorText>{controlador.erroAoSalvar}</ErrorText>}
      <Button type="submit" larguraTotal carregando={controlador.salvando}>
        {rotuloDeSalvar}
      </Button>
    </form>
  );
}
