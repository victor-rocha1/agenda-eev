import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ErrorText } from '../../components/Message/Message';
import Button from '../../components/Button/Button';
import Field from '../../components/Field/Field';
import { ConfirmModal, ModalActions } from '../../components/Modal/Modal';
import { CanceledTag } from '../../components/Tag/Tag';
import { JanelaDoCompromisso, useCompromisso } from './FormularioDeCompromisso';
import {
  alterarCompromisso,
  cancelarCompromisso,
  excluirCompromisso,
  reativarCompromisso,
} from '../../../data/compromissos';
import { enderecoDeCopia } from '../../../utils/enderecos';
import { paraSalvar, rascunhoDe } from '../../../utils/formulario';
import { useAcao } from '../../../utils/hooks';

export default function EdicaoDeCompromisso({ compromisso, opcoes, aoSalvar, aoFechar }) {
  const { id, status, motivo_cancelamento } = compromisso;
  const cancelado = status === 'cancelado';
  const navegar = useNavigate();
  const [confirmando, setConfirmando] = useState(null);
  const reativacao = useAcao('Não foi possível reativar. Confira a internet e tente de novo.');
  const controlador = useCompromisso({
    inicial: rascunhoDe(compromisso),
    tagSalva: compromisso.tag,
    opcoes,
    salvar: async (rascunho) => {
      await alterarCompromisso(id, paraSalvar(rascunho));
      aoSalvar('Alterações salvas.');
    },
  });
  const { mudancas } = controlador;

  const concluir = (confirmacao) => {
    mudancas.liberar();
    aoSalvar(confirmacao);
    aoFechar();
  };
  const reativar = async () => {
    if (await reativacao.executar(() => reativarCompromisso(id))) concluir('Evento reativado.');
  };

  return (
    <>
      <JanelaDoCompromisso
        titulo="Editar compromisso"
        controlador={controlador}
        rotuloDeSalvar="Salvar alterações"
        aoFechar={aoFechar}
        antes={
          cancelado && (
            <div className="flex flex-col items-start gap-1.5">
              <CanceledTag />
              {motivo_cancelamento && (
                <p className="tipo-apoio text-texto-secundario">Motivo: {motivo_cancelamento}</p>
              )}
            </div>
          )
        }
        depois={
          <OutrasAcoes erro={reativacao.erro}>
            <AcaoExplicada texto="Abre um novo com os mesmos dados e a data vazia.">
              <Button
                variante="secundario"
                icone="copiar"
                larguraTotal
                // Troca o endereço, para o "voltar" levar à lista e não a esta janela.
                onClick={() =>
                  mudancas.pedir(() => navegar(enderecoDeCopia(id), { replace: true }))
                }
              >
                Duplicar compromisso
              </Button>
            </AcaoExplicada>
            {cancelado ? (
              <AcaoExplicada texto="Volta para a agenda sem o risco, a marca e o motivo.">
                <Button
                  variante="secundario"
                  icone="desfazer"
                  larguraTotal
                  carregando={reativacao.executando}
                  onClick={() => mudancas.pedir(() => reativar())}
                >
                  Reativar evento
                </Button>
              </AcaoExplicada>
            ) : (
              <AcaoExplicada texto="Continua na agenda, riscado e marcado como [CANCELADO].">
                <Button
                  variante="secundario"
                  icone="cancelar"
                  larguraTotal
                  onClick={() => mudancas.pedir(() => setConfirmando('cancelar'))}
                >
                  Cancelar evento
                </Button>
              </AcaoExplicada>
            )}
            <AcaoExplicada texto="Apaga o registro. Use só para erro de cadastro ou duplicata.">
              <Button
                variante="discreto"
                icone="lixeira"
                larguraTotal
                onClick={() => setConfirmando('excluir')}
              >
                Excluir definitivamente
              </Button>
            </AcaoExplicada>
          </OutrasAcoes>
        }
      />
      {confirmando === 'cancelar' && (
        <JanelaDeCancelamento
          compromisso={compromisso}
          aoCancelar={() => concluir('Evento cancelado.')}
          aoFechar={() => setConfirmando(null)}
        />
      )}
      {confirmando === 'excluir' && (
        <JanelaDeExclusao
          compromisso={compromisso}
          aoExcluir={() => concluir('Compromisso excluído.')}
          aoPreferirCancelar={() => setConfirmando('cancelar')}
          aoFechar={() => setConfirmando(null)}
        />
      )}
    </>
  );
}

function JanelaDeCancelamento({ compromisso, aoCancelar, aoFechar }) {
  const [motivo, setMotivo] = useState('');
  const acao = useAcao('Não foi possível cancelar. Confira a internet e tente de novo.');
  const cancelar = async () => {
    const pronto = await acao.executar(() =>
      cancelarCompromisso(compromisso.id, motivo.trim() || null),
    );
    if (pronto) aoCancelar();
  };
  return (
    <ConfirmModal
      titulo={`Cancelar ${compromisso.titulo}?`}
      texto="O compromisso continua na agenda, riscado e com a marca [CANCELADO]. Escala e repertório ficam guardados."
      destaque="O motivo aparece para todos que abrirem o compromisso."
      erro={acao.erro}
      aoFechar={aoFechar}
      acoes={
        <ModalActions
          principal={
            <Button icone="cancelar" carregando={acao.executando} onClick={() => cancelar()}>
              Cancelar evento
            </Button>
          }
        />
      }
    >
      <Field
        rotulo="Motivo (opcional)"
        value={motivo}
        onChange={(evento) => setMotivo(evento.target.value)}
      />
    </ConfirmModal>
  );
}

function JanelaDeExclusao({ compromisso, aoExcluir, aoPreferirCancelar, aoFechar }) {
  const acao = useAcao('Não foi possível excluir. Confira a internet e tente de novo.');
  const jaCancelado = compromisso.status === 'cancelado';
  const excluir = async () => {
    if (await acao.executar(() => excluirCompromisso(compromisso.id))) aoExcluir();
  };
  return (
    <ConfirmModal
      titulo={`Excluir ${compromisso.titulo}?`}
      texto="O compromisso, a escala e o repertório serão apagados. Essa ação não pode ser desfeita."
      destaque={
        jaCancelado
          ? undefined
          : 'Se o evento só não vai mais acontecer, cancele em vez de excluir.'
      }
      erro={acao.erro}
      aoFechar={aoFechar}
      acoes={
        <ModalActions
          principal={
            <Button icone="lixeira" carregando={acao.executando} onClick={() => excluir()}>
              Excluir definitivamente
            </Button>
          }
          segunda={
            !jaCancelado && (
              <Button variante="secundario" onClick={aoPreferirCancelar}>
                Cancelar evento
              </Button>
            )
          }
        />
      }
    />
  );
}

/** Parte de baixo da edição, separada do "Salvar" por uma linha. */
function OutrasAcoes({ children, erro }) {
  return (
    <div className="flex flex-col gap-2 border-t border-borda-sutil pt-5">
      {children}
      {erro && <ErrorText>{erro}</ErrorText>}
    </div>
  );
}

/** Botão com uma linha embaixo que diz o que ele faz. */
function AcaoExplicada({ children, texto }) {
  return (
    <>
      {children}
      <p className="tipo-apoio text-texto-secundario">{texto}</p>
    </>
  );
}
