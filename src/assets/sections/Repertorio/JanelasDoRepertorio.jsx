import { useRef, useState } from 'react';
import Button from '../../components/Button/Button';
import { CopyButton, TextPreview, useCopy } from '../../components/CopyText/CopyText';
import Field from '../../components/Field/Field';
import Modal, { ConfirmModal, ModalActions, UnsavedModal } from '../../components/Modal/Modal';
import Reordenar from './Reordenar';
import { formatarMomento } from '../../../utils/datas';
import {
  adicionarBloco,
  guardarMusica,
  lerMusicaDigitada,
  MODELOS,
  paraSalvar,
  removerMusica,
} from '../../../utils/repertorio';
import { textoDaMusica } from '../../../utils/whatsapp';

export default function JanelasDoRepertorio({ compromisso, controlador }) {
  return (
    <>
      <JanelaEscolhida compromisso={compromisso} controlador={controlador} />
      <UnsavedModal
        oQueMudou="Você mudou a escala ou o repertório."
        mudancas={controlador.mudancas}
        salvando={controlador.salvando}
        aoSalvar={controlador.salvar}
      />
      {controlador.conflito && (
        <JanelaDoConflito conflito={controlador.conflito} salvando={controlador.salvando} />
      )}
    </>
  );
}

function JanelaEscolhida({ compromisso, controlador }) {
  const { janela, rascunho, mudarBlocos, fecharJanela } = controlador;
  const { blocos } = rascunho;
  const concluir = (novos) => {
    mudarBlocos(novos);
    fecharJanela();
  };

  switch (janela?.qual) {
    case 'musica': {
      const { bloco, musica } = janela;
      return (
        <JanelaDaMusica
          nomeDoBloco={bloco.nome}
          musica={musica}
          aoSalvar={(nova) => concluir(guardarMusica(blocos, bloco.id, nova, musica?.id))}
          aoRemover={() => concluir(removerMusica(blocos, bloco.id, musica?.id ?? ''))}
          aoFechar={fecharJanela}
        />
      );
    }
    case 'bloco':
      return (
        <JanelaDoNovoBloco
          aoAdicionar={(nome) => concluir(adicionarBloco(blocos, nome))}
          aoFechar={fecharJanela}
        />
      );
    case 'ordem':
      return <Reordenar blocos={blocos} aoMudar={mudarBlocos} aoFechar={fecharJanela} />;
    case 'modelo':
      return (
        <JanelaDaTroca
          modelo={janela.modelo}
          aoTrocar={() => controlador.usarModelo(janela.modelo)}
          aoFechar={fecharJanela}
        />
      );
    case 'salvar-antes':
      return (
        <JanelaDeSalvarAntes
          salvando={controlador.salvando}
          aoSalvar={() => controlador.salvarECopiar()}
          aoFechar={fecharJanela}
        />
      );
    case 'copia': {
      const { escala, blocos: salvos, link_cifra } = paraSalvar(rascunho);
      const texto = textoDaMusica(compromisso, {
        escala: escala.map(({ nome }) => nome),
        blocos: salvos,
        linkDaCifra: link_cifra,
      });
      return <JanelaDaCopia texto={texto} aoFechar={fecharJanela} />;
    }
    case undefined:
      return null;
  }
}

function JanelaDaMusica({ nomeDoBloco, musica, aoSalvar, aoRemover, aoFechar }) {
  const [nome, setNome] = useState(musica?.nome ?? '');
  const [link, setLink] = useState(musica?.link ?? '');
  const [erros, setErros] = useState({});

  const enviar = (evento) => {
    evento.preventDefault();
    const lida = lerMusicaDigitada(nome, link);
    if (lida.erros) setErros(lida.erros);
    else aoSalvar(lida.musica);
  };

  return (
    <Modal titulo={`Música em ${nomeDoBloco}`} aoFechar={aoFechar}>
      <p className="tipo-apoio text-texto-secundario">Preencha o nome, o link ou os dois.</p>
      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <Field
          rotulo="Nome"
          placeholder="Nome da música"
          autoComplete="off"
          value={nome}
          erro={erros.nome}
          onChange={(evento) => {
            setNome(evento.target.value);
            setErros({});
          }}
        />
        <Field
          rotulo="Link"
          placeholder="https://"
          type="url"
          autoComplete="off"
          value={link}
          erro={erros.link}
          onChange={(evento) => {
            setLink(evento.target.value);
            setErros({});
          }}
        />
        <div className="flex flex-col gap-2.5">
          <Button type="submit" larguraTotal>
            Salvar música
          </Button>
          {musica ? (
            <Button variante="discreto" icone="lixeira" larguraTotal onClick={aoRemover}>
              Remover música
            </Button>
          ) : (
            <Button variante="discreto" larguraTotal onClick={aoFechar}>
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}

function JanelaDoNovoBloco({ aoAdicionar, aoFechar }) {
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState();
  const enviar = (evento) => {
    evento.preventDefault();
    if (nome.trim() === '') setErro('Preencha o nome do bloco.');
    else aoAdicionar(nome);
  };
  return (
    <Modal titulo="Adicionar bloco" aoFechar={aoFechar}>
      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <Field
          rotulo="Nome do bloco"
          placeholder="Ex.: Ação de Graças"
          autoComplete="off"
          value={nome}
          erro={erro}
          onChange={(evento) => {
            setNome(evento.target.value);
            setErro(undefined);
          }}
        />
        <div className="flex flex-col gap-2.5">
          <Button type="submit" larguraTotal>
            Adicionar bloco
          </Button>
          <Button variante="discreto" larguraTotal onClick={aoFechar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function JanelaDaTroca({ modelo, aoTrocar, aoFechar }) {
  return (
    <ConfirmModal
      titulo={`Trocar para ${MODELOS[modelo].rotulo}?`}
      texto="As músicas já preenchidas não se perdem. Elas vão para blocos extras, no fim do repertório."
      aoFechar={aoFechar}
      acoes={<ModalActions principal={<Button onClick={aoTrocar}>Trocar modelo</Button>} />}
    />
  );
}

function JanelaDaCopia({ texto, aoFechar }) {
  const previa = useRef(null);
  const copia = useCopy(texto, previa);
  return (
    <Modal titulo="Escala e repertório" aoFechar={aoFechar}>
      <p className="tipo-apoio text-texto-secundario">
        Confira o texto, copie e cole no grupo. Nada é enviado automaticamente.
      </p>
      <TextPreview texto={texto} ref={previa} />
      <CopyButton variante="principal" copia={copia}>
        Copiar texto
      </CopyButton>
    </Modal>
  );
}

/** O texto copiado precisa ser igual ao que a equipe vê no site. */
function JanelaDeSalvarAntes({ salvando, aoSalvar, aoFechar }) {
  return (
    <ConfirmModal
      titulo="Salvar antes de copiar?"
      texto="Você mudou a escala ou o repertório. Salve para copiar o texto atualizado."
      aoFechar={aoFechar}
      acoes={
        <ModalActions
          principal={
            <Button carregando={salvando} onClick={aoSalvar}>
              Salvar e copiar
            </Button>
          }
        />
      }
    />
  );
}

/** Tela 38: outra pessoa salvou enquanto esta editava. */
function JanelaDoConflito({ conflito, salvando }) {
  const { salvo_por, salvo_em } = conflito;
  const quando = salvo_em ? ` ${formatarMomento(salvo_em)}` : '';
  return (
    <ConfirmModal
      titulo="Outra pessoa salvou antes"
      texto={`${salvo_por ?? 'Outra pessoa'} salvou este repertório${quando}, enquanto você editava.`}
      destaque="Nada foi sobrescrito. Escolha qual versão fica."
      erro={conflito.erro}
      aoFechar={conflito.fechar}
      acoes={
        <ModalActions
          principal={
            <Button carregando={conflito.abrindo} onClick={() => conflito.verOutraVersao()}>
              {salvo_por ? `Ver a versão de ${salvo_por}` : 'Ver a outra versão'}
            </Button>
          }
          segunda={
            <Button
              variante="secundario"
              carregando={salvando}
              onClick={() => conflito.usarMinhaVersao()}
            >
              Usar a minha versão
            </Button>
          }
        />
      }
    />
  );
}
