import { useState } from 'react';
import AddField from '../../components/AddField/AddField';
import Button, { IconButton } from '../../components/Button/Button';
import { RadioGroup, Switch } from '../../components/Choice/Choice';
import ColorPicker from '../../components/ColorPicker/ColorPicker';
import Field, { SelectField } from '../../components/Field/Field';
import FormModal from '../../components/FormModal/FormModal';
import { ErrorText } from '../../components/Message/Message';
import { ConfirmModal, ModalActions } from '../../components/Modal/Modal';
import {
  excluirEndereco,
  excluirModelo,
  excluirTag,
  salvarEndereco,
  salvarModelo,
  salvarTag,
} from '../../../data/cadastros';
import {
  adicionarParte,
  enderecoParaSalvar,
  modeloParaSalvar,
  moverParte,
  NOVA_TAG,
  NOVO_ENDERECO,
  NOVO_MODELO,
  tagParaSalvar,
  validarEndereco,
  validarModelo,
  validarTag,
} from '../../../utils/cadastros';
import { QUEM_VE } from '../../../utils/compromissos';
import { useAcao } from '../../../utils/hooks';
import useFormulario from '../../../utils/useFormulario';

/*
 * Cada janela recebe "item", vazio no cadastro novo, as listas de "cadastros", "aoSalvar", que mostra
 * a confirmação e lê tudo de novo, e "aoFechar".
 */

const QUEM_VE_A_TAG = [
  ...QUEM_VE,
  {
    valor: null,
    rotulo: 'Escolher em cada compromisso',
    explicacao: 'Quem cadastra decide na hora.',
  },
];

export function JanelaDaTag({ item, cadastros, aoSalvar, aoFechar }) {
  const controlador = useCadastro({
    inicial: item ?? NOVA_TAG,
    validar: validarTag,
    gravar: (tag) => salvarTag(tagParaSalvar(tag)),
    aoGravar: () => aoSalvar('Tag salva.'),
  });
  const { rascunho, mudar } = controlador;
  const mudouQuemVe = item && rascunho.quem_ve && rascunho.quem_ve !== item.quem_ve;
  const concluir = (confirmacao) => {
    controlador.mudancas.liberar();
    aoSalvar(confirmacao);
    aoFechar();
  };
  // O cadastro de compromissos precisa de pelo menos uma.
  const ehUnica = cadastros.tags.filter(({ arquivada }) => !arquivada).length === 1;

  return (
    <FormModal
      titulo={item ? 'Editar tag' : 'Nova tag'}
      controlador={controlador}
      rotuloDeSalvar="Salvar tag"
      oQueMudou="Você mudou esta tag."
      aoFechar={aoFechar}
      depois={
        item?.arquivada ? (
          <Restauracao tag={item} aoConcluir={() => concluir('A tag voltou para o cadastro.')} />
        ) : (
          item &&
          !ehUnica && (
            <Exclusao
              rotulo="Excluir tag"
              nome={item.nome}
              texto="Se algum compromisso já usa esta tag, ela é arquivada em vez de apagada, e ele continua igual."
              excluir={() => excluirTag(item.codigo)}
              aoExcluir={(resposta) =>
                concluir(
                  resposta === 'arquivada'
                    ? 'Tag arquivada, porque já está em uso.'
                    : 'Tag excluída.',
                )
              }
            />
          )
        )
      }
    >
      <CampoDeNome controlador={controlador} rotulo="Nome" placeholder="Ex.: Teatro" />
      <ColorPicker rotulo="Cor" valor={rascunho.cor} aoMudar={(cor) => mudar({ cor })} />
      <div className="flex flex-col gap-2">
        <RadioGroup
          rotulo="Quem vê"
          opcoes={QUEM_VE_A_TAG}
          valor={rascunho.quem_ve}
          aoMudar={(quem_ve) => mudar({ quem_ve })}
        />
        <p role="status" className="tipo-apoio text-texto-principal">
          {mudouQuemVe && 'Vale para todos os compromissos com esta tag, também os que já existem.'}
        </p>
      </div>
      <Switch
        rotulo="Tem escala e repertório"
        explicacao="A equipe de música monta os dois."
        marcado={rascunho.tem_repertorio}
        aoMudar={(tem_repertorio) => mudar({ tem_repertorio })}
      />
      {rascunho.tem_repertorio && (
        <SelectField
          rotulo="Modelo sugerido"
          value={rascunho.modelo ?? ''}
          onChange={(evento) => mudar({ modelo: evento.target.value || null })}
        >
          <option value="">Nenhum</option>
          {cadastros.modelos.map(({ codigo, nome }) => (
            <option key={codigo} value={codigo}>
              {nome}
            </option>
          ))}
        </SelectField>
      )}
    </FormModal>
  );
}

export function JanelaDoEndereco({ item, aoSalvar, aoFechar }) {
  const controlador = useCadastro({
    inicial: item ? { ...item, endereco: item.endereco ?? '' } : NOVO_ENDERECO,
    validar: validarEndereco,
    gravar: (endereco) => salvarEndereco(enderecoParaSalvar(endereco)),
    aoGravar: () => aoSalvar('Endereço salvo.'),
  });
  const { rascunho, mudar } = controlador;
  return (
    <FormModal
      titulo={item ? 'Editar endereço' : 'Novo endereço'}
      controlador={controlador}
      rotuloDeSalvar="Salvar endereço"
      oQueMudou="Você mudou este endereço."
      aoFechar={aoFechar}
      depois={
        item && (
          <Exclusao
            rotulo="Excluir endereço"
            nome={item.nome}
            texto="Ele deixa de aparecer no cadastro. Os compromissos que já usam continuam com o nome do lugar."
            excluir={() => excluirEndereco(item.id)}
            aoExcluir={() => {
              controlador.mudancas.liberar();
              aoSalvar('Endereço excluído.');
              aoFechar();
            }}
          />
        )
      }
    >
      <CampoDeNome controlador={controlador} rotulo="Nome do lugar" placeholder="Ex.: Matriz" />
      <Field
        rotulo="Endereço (opcional)"
        placeholder="Rua, número e bairro"
        value={rascunho.endereco}
        aviso="Aparece no detalhe do compromisso, com o caminho no mapa."
        onChange={(evento) => mudar({ endereco: evento.target.value })}
      />
    </FormModal>
  );
}

export function JanelaDoModelo({ item, aoSalvar, aoFechar }) {
  const controlador = useCadastro({
    inicial: item ?? NOVO_MODELO,
    validar: validarModelo,
    gravar: (modelo) => salvarModelo(modeloParaSalvar(modelo)),
    aoGravar: () => aoSalvar('Modelo salvo.'),
  });
  const { rascunho, mudar, erros } = controlador;
  return (
    <FormModal
      titulo={item ? 'Editar modelo' : 'Novo modelo'}
      controlador={controlador}
      rotuloDeSalvar="Salvar modelo"
      oQueMudou="Você mudou este modelo."
      aoFechar={aoFechar}
      depois={
        item && (
          <Exclusao
            rotulo="Excluir modelo"
            nome={item.nome}
            texto="Os repertórios já montados continuam iguais."
            excluir={() => excluirModelo(item.codigo)}
            aoExcluir={() => {
              controlador.mudancas.liberar();
              aoSalvar('Modelo excluído.');
              aoFechar();
            }}
          />
        )
      }
    >
      <CampoDeNome controlador={controlador} rotulo="Nome" placeholder="Ex.: Vigília" />
      <Partes blocos={rascunho.blocos} aoMudar={(blocos) => mudar({ blocos })} />
      <NovaParte
        blocos={rascunho.blocos}
        erro={erros.blocos}
        aoMudar={(blocos) => mudar({ blocos })}
      />
    </FormModal>
  );
}

function Partes({ blocos, aoMudar }) {
  if (blocos.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="mb-0.5 tipo-rotulo">Partes, na ordem</span>
      <ul aria-label="Partes, na ordem" className="flex flex-col gap-1.5">
        {blocos.map((nome, posicao) => (
          <li key={nome} className="flex items-center rounded-controle bg-fundo-elevado pl-2.5">
            <span className="min-w-0 flex-1 tipo-apoio break-words text-texto-principal">
              {nome}
            </span>
            <IconButton
              icone="cima"
              rotulo={`Subir ${nome}`}
              disabled={posicao === 0}
              onClick={() => aoMudar(moverParte(blocos, posicao, -1))}
            />
            <IconButton
              icone="baixo"
              rotulo={`Descer ${nome}`}
              disabled={posicao === blocos.length - 1}
              onClick={() => aoMudar(moverParte(blocos, posicao, 1))}
            />
            <IconButton
              icone="fechar"
              rotulo={`Tirar ${nome}`}
              onClick={() => aoMudar(blocos.filter((bloco) => bloco !== nome))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function NovaParte({ blocos, erro, aoMudar }) {
  const [digitada, setDigitada] = useState('');
  const [recusa, setRecusa] = useState();
  const adicionar = () => {
    const resultado = adicionarParte(blocos, digitada);
    setRecusa(resultado.erro);
    if (resultado.erro) return;
    aoMudar(resultado.blocos);
    setDigitada('');
  };
  return (
    <AddField
      rotulo="Nova parte"
      placeholder="Ex.: Entrada"
      value={digitada}
      erro={recusa ?? erro}
      onChange={(evento) => {
        setDigitada(evento.target.value);
        setRecusa(undefined);
      }}
      aoAdicionar={adicionar}
    />
  );
}

function CampoDeNome({ controlador: { rascunho, erros, mudar }, ...campo }) {
  return (
    <Field
      {...campo}
      maxLength={60}
      value={rascunho.nome}
      erro={erros.nome}
      onChange={(evento) => mudar({ nome: evento.target.value })}
    />
  );
}

/** Botão no fim da janela, que pergunta antes. "aoExcluir" recebe a resposta do banco. */
function Exclusao({ rotulo, nome, texto, excluir, aoExcluir }) {
  const [perguntando, setPerguntando] = useState(false);
  const acao = useAcao('Não foi possível excluir. Confira a internet e tente de novo.');
  const confirmar = async () => {
    let resposta;
    const deuCerto = await acao.executar(async () => {
      resposta = await excluir();
    });
    if (deuCerto) aoExcluir(resposta);
  };
  return (
    <>
      <Button
        variante="secundario"
        icone="lixeira"
        larguraTotal
        onClick={() => setPerguntando(true)}
      >
        {rotulo}
      </Button>
      {perguntando && (
        <ConfirmModal
          titulo={`Excluir ${nome}?`}
          texto={texto}
          erro={acao.erro}
          aoFechar={() => setPerguntando(false)}
          acoes={
            <ModalActions
              principal={
                <Button icone="lixeira" carregando={acao.executando} onClick={() => confirmar()}>
                  {rotulo}
                </Button>
              }
            />
          }
        />
      )}
    </>
  );
}

function Restauracao({ tag, aoConcluir }) {
  const acao = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');
  const restaurar = async () => {
    if (await acao.executar(() => salvarTag({ ...tag, arquivada: false }))) aoConcluir();
  };
  return (
    <div className="flex flex-col gap-2">
      {acao.erro && <ErrorText>{acao.erro}</ErrorText>}
      <Button
        variante="secundario"
        icone="desfazer"
        larguraTotal
        carregando={acao.executando}
        onClick={() => restaurar()}
      >
        Voltar a usar
      </Button>
    </div>
  );
}

/** Formulário de um cadastro com nome único. */
function useCadastro({ inicial, validar, gravar, aoGravar }) {
  return useFormulario({
    inicial,
    validar,
    salvar: async (rascunho) => {
      if ((await gravar(rascunho)) === 'nome-repetido') {
        return { nome: 'Já existe outro com esse nome.' };
      }
      return aoGravar();
    },
  });
}
