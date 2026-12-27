import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Botao } from '../../componentes/Botao';
import { TagCancelado } from '../../componentes/Tag';
import { useAcao } from '../../componentes/useAcao';
import type { Compromisso } from '../../compromissos/compromisso';
import { enderecoDeCopia } from '../../enderecos';
import { AcaoExplicada, OutrasAcoes } from '../componentes/OutrasAcoes';
import { useControladorDoFormulario } from '../controladores/useControladorDoFormulario';
import { alterarCompromisso, reativarCompromisso } from '../dados/fonte';
import { rascunhoDe } from '../rascunho';
import { JanelaDeCancelamento } from './JanelaDeCancelamento';
import { JanelaDeExclusao } from './JanelaDeExclusao';
import { JanelaDoFormulario } from './JanelaDoFormulario';

interface Props {
  compromisso: Compromisso;
  /** Avisa que o banco mudou, com a frase de confirmação. */
  aoSalvar: (confirmacao: string) => void;
  aoFechar: () => void;
}

export function JanelaDeEdicao({ compromisso, aoSalvar, aoFechar }: Props) {
  const { id, status, motivo_cancelamento } = compromisso;
  const cancelado = status === 'cancelado';
  const navegar = useNavigate();
  const [confirmando, setConfirmando] = useState<'cancelar' | 'excluir' | null>(null);
  const reativacao = useAcao('Não foi possível reativar. Confira a internet e tente de novo.');
  const controlador = useControladorDoFormulario({
    inicial: rascunhoDe(compromisso),
    tipoSalvo: compromisso.tipo,
    salvar: async (dados) => {
      await alterarCompromisso(id, dados);
      aoSalvar('Alterações salvas.');
    },
  });
  const { mudancas } = controlador;

  const concluir = (confirmacao: string) => {
    mudancas.liberar();
    aoSalvar(confirmacao);
    aoFechar();
  };
  const reativar = async () => {
    if (await reativacao.executar(() => reativarCompromisso(id))) concluir('Evento reativado.');
  };

  return (
    <>
      <JanelaDoFormulario
        titulo="Editar compromisso"
        controlador={controlador}
        rotuloDeSalvar="Salvar alterações"
        aoFechar={aoFechar}
        antes={
          cancelado && (
            <div className="flex flex-col items-start gap-1.5">
              <TagCancelado />
              {motivo_cancelamento && (
                <p className="tipo-apoio text-texto-secundario">Motivo: {motivo_cancelamento}</p>
              )}
            </div>
          )
        }
        depois={
          <OutrasAcoes erro={reativacao.erro}>
            <AcaoExplicada texto="Abre um novo com os mesmos dados e a data vazia.">
              <Botao
                variante="secundario"
                icone="copiar"
                larguraTotal
                // Troca o endereço, para o "voltar" levar à lista e não a esta janela.
                onClick={() =>
                  mudancas.pedir(() => void navegar(enderecoDeCopia(id), { replace: true }))
                }
              >
                Duplicar compromisso
              </Botao>
            </AcaoExplicada>
            {cancelado ? (
              <AcaoExplicada texto="Volta para a agenda sem o risco, a marca e o motivo.">
                <Botao
                  variante="secundario"
                  icone="desfazer"
                  larguraTotal
                  carregando={reativacao.executando}
                  onClick={() => mudancas.pedir(() => void reativar())}
                >
                  Reativar evento
                </Botao>
              </AcaoExplicada>
            ) : (
              <AcaoExplicada texto="Continua na agenda, riscado e marcado como [CANCELADO].">
                <Botao
                  variante="secundario"
                  icone="cancelar"
                  larguraTotal
                  onClick={() => mudancas.pedir(() => setConfirmando('cancelar'))}
                >
                  Cancelar evento
                </Botao>
              </AcaoExplicada>
            )}
            <AcaoExplicada texto="Apaga o registro. Use só para erro de cadastro ou duplicata.">
              <Botao
                variante="discreto"
                icone="lixeira"
                larguraTotal
                onClick={() => setConfirmando('excluir')}
              >
                Excluir definitivamente
              </Botao>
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
