import { useState } from 'react';
import Title from '../assets/components/Title/Title';
import Button from '../assets/components/Button/Button';
import Field from '../assets/components/Field/Field';
import { ErrorText, Toast, useToast } from '../assets/components/Message/Message';
import { ConfirmModal, ModalActions } from '../assets/components/Modal/Modal';
import Page, { CenterCard } from '../assets/components/Page/Page';
import Topo from '../assets/sections/Topo/Topo';
import { useSessao } from '../data/sessao';
import { SEM_ACESSO } from '../utils/acessos';
import { useAcao } from '../utils/hooks';

export default function Conta() {
  const { pessoa } = useSessao();
  // O nome digitado recomeça quando a pessoa muda.
  return pessoa && <DadosDaConta key={pessoa.email} pessoa={pessoa} />;
}

function DadosDaConta({ pessoa }) {
  const conta = useConta(pessoa);
  return (
    <>
      <Topo>
        <Title leve="minha" forte="Conta">
          Seus dados e seu acesso.
        </Title>
      </Topo>
      <Page>
        <CenterCard>
          <SecaoDosDados pessoa={pessoa} controlador={conta} />
        </CenterCard>
      </Page>

      {conta.janela === 'excluir' && (
        <JanelaDeExclusao
          erro={conta.erroAoExcluir}
          excluindo={conta.excluindo}
          aoExcluir={() => conta.excluir()}
          aoFechar={conta.fecharJanela}
        />
      )}
      {conta.janela === 'unico-lider' && <JanelaDoUnicoLider aoFechar={conta.fecharJanela} />}
      <Toast {...conta.mensagem} />
    </>
  );
}

/** Nome, mensagem e janelas da Minha conta. */
function useConta(pessoa) {
  const { mudarNome, excluirConta } = useSessao();
  const [nome, setNome] = useState(pessoa.nome);
  const [erroNoNome, setErroNoNome] = useState();
  const [janela, setJanela] = useState(null);
  const { mensagem, avisar } = useToast();
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');
  const exclusao = useAcao('Não foi possível excluir. Confira a internet e tente de novo.');

  return {
    nome,
    mudarNome: (novo) => {
      setNome(novo);
      setErroNoNome(undefined);
    },
    erroNoNome,
    salvar: async () => {
      const limpo = nome.trim();
      if (limpo === '') return setErroNoNome('Preencha o seu nome.');
      if (!(await envio.executar(() => mudarNome(limpo)))) return;
      setNome(limpo);
      avisar('Nome salvo.');
    },
    salvando: envio.executando,
    erroAoSalvar: envio.erro,
    mensagem,
    janela,
    abrirExclusao: () => setJanela('excluir'),
    fecharJanela: () => setJanela(null),
    /** Quando dá certo a pessoa vira visitante, e o endereço da conta leva para a agenda. */
    excluir: () =>
      exclusao.executar(async () => {
        if ((await excluirConta()) === 'unico-lider') setJanela('unico-lider');
      }),
    excluindo: exclusao.executando,
    erroAoExcluir: exclusao.erro,
  };
}

function SecaoDosDados({ pessoa, controlador }) {
  const enviar = (evento) => {
    evento.preventDefault();
    controlador.salvar();
  };
  return (
    <>
      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <Field
          rotulo="Nome"
          autoComplete="name"
          value={controlador.nome}
          erro={controlador.erroNoNome}
          onChange={(evento) => controlador.mudarNome(evento.target.value)}
        />
        <Informacao titulo="E-mail" explicacao="Vem da sua conta Google.">
          <p className="break-words">{pessoa.email}</p>
        </Informacao>
        <Informacao titulo="Acesso">
          <div className="my-1 flex flex-wrap gap-2">
            {(pessoa.acessos.length > 0 ? pessoa.acessos : [SEM_ACESSO.nome]).map((acesso) => (
              <span
                key={acesso}
                className="rounded-tag bg-texto-principal px-2 py-1 tipo-badge text-texto-invertido"
              >
                {acesso}
              </span>
            ))}
          </div>
        </Informacao>
        {controlador.erroAoSalvar && <ErrorText>{controlador.erroAoSalvar}</ErrorText>}
        <Button type="submit" larguraTotal carregando={controlador.salvando}>
          Salvar nome
        </Button>
      </form>
      <hr className="border-borda-sutil" />
      <Button variante="discreto" icone="lixeira" larguraTotal onClick={controlador.abrirExclusao}>
        Excluir minha conta
      </Button>
    </>
  );
}

/** Dado que a pessoa vê, mas não muda. */
function Informacao({ titulo, explicacao, children }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="tipo-rotulo">{titulo}</h2>
      {children}
      {explicacao && <p className="tipo-apoio text-texto-secundario">{explicacao}</p>}
    </div>
  );
}

function JanelaDeExclusao({ erro, excluindo, aoExcluir, aoFechar }) {
  return (
    <ConfirmModal
      titulo="Excluir sua conta?"
      texto="Seu nome e seu e-mail saem do sistema, e você perde o acesso à Música e à Liderança."
      destaque="Seu nome continua nas escalas antigas."
      erro={erro}
      aoFechar={aoFechar}
      acoes={
        <ModalActions
          principal={
            <Button icone="lixeira" carregando={excluindo} onClick={aoExcluir}>
              Excluir minha conta
            </Button>
          }
        />
      }
    />
  );
}

/** O banco recusou, porque a agenda ficaria sem ninguém para cuidar dela. */
function JanelaDoUnicoLider({ aoFechar }) {
  return (
    <ConfirmModal
      titulo="Só você está na liderança"
      texto="Antes de excluir sua conta, dê o acesso de Liderança a outra pessoa."
      destaque="Sem ninguém na liderança, a agenda fica sem quem cuide dela."
      aoFechar={aoFechar}
      acoes={
        <Button variante="secundario" larguraTotal onClick={aoFechar}>
          Voltar
        </Button>
      }
    />
  );
}
