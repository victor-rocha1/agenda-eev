import { useState } from 'react';
import { Toast, useToast } from '../assets/components/Message/Message';
import { UnsavedModal } from '../assets/components/Modal/Modal';
import Page from '../assets/components/Page/Page';
import Title from '../assets/components/Title/Title';
import AbasDaLideranca from '../assets/sections/AbasDaLideranca/AbasDaLideranca';
import { Carregamento } from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import Permissoes from '../assets/sections/Permissoes/Permissoes';
import MudarAcesso from '../assets/sections/Pessoas/MudarAcesso';
import Pessoas from '../assets/sections/Pessoas/Pessoas';
import Topo from '../assets/sections/Topo/Topo';
import { lerAcessos, salvarPermissoes } from '../data/acessos';
import { useSessao } from '../data/sessao';
import { saoIguais } from '../utils/acessos';
import { ENDERECOS } from '../utils/enderecos';
import { useAcao, useLeitura, useMudancasNaoSalvas } from '../utils/hooks';

/** Quem é da equipe e o que cada acesso pode fazer. */
export default function Acessos() {
  const acessos = useAcessos();
  const { leitura, emMudanca } = acessos;
  return (
    <>
      <Topo>
        <Title leve="equipe de" forte="Liderança">
          <span className="lg:hidden">Quem é da equipe e o que cada acesso faz.</span>
          <span className="hidden lg:inline">
            Veja quem é da equipe e o que cada acesso pode fazer.
          </span>
        </Title>
      </Topo>

      <Page>
        <div className="flex flex-col gap-6 lg:gap-8">
          <AbasDaLideranca atual={ENDERECOS.acessos} />
          <Carregamento leitura={leitura} oQue="os acessos" aoTentarDeNovo={acessos.tentarDeNovo}>
            {() => (
              <>
                <Pessoas
                  pessoas={leitura.dados.pessoas}
                  papeis={leitura.dados.papeis}
                  aoMudar={acessos.mudarAcessoDe}
                />
                <Permissoes
                  papeis={leitura.dados.papeis}
                  funcionalidades={leitura.dados.funcionalidades}
                  permissoes={acessos.permissoes}
                  envio={acessos.envio}
                  aoMudar={acessos.mudarPermissoes}
                  aoSalvar={acessos.salvar}
                />
              </>
            )}
          </Carregamento>
        </div>
      </Page>

      {emMudanca && (
        <MudarAcesso
          key={emMudanca.id}
          pessoa={emMudanca}
          papeis={leitura.dados.papeis}
          aoSalvar={acessos.aoSalvar}
          aoFechar={acessos.fecharJanela}
        />
      )}
      <UnsavedModal
        oQueMudou="Você mudou o que cada acesso pode fazer."
        mudancas={acessos.mudancas}
        salvando={acessos.envio.executando}
        aoSalvar={acessos.salvar}
      />
      <Toast {...acessos.mensagem} />
    </>
  );
}

function useAcessos() {
  const { atualizar: atualizarSessao } = useSessao();
  const { leitura, atualizar, tentarDeNovo } = useLeitura(lerAcessos);
  const [rascunho, setRascunho] = useState(null);
  const [emMudanca, setEmMudanca] = useState(null);
  const { mensagem, avisar } = useToast();
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');

  const salvas = leitura.dados?.permissoes ?? [];
  const permissoes = rascunho ?? salvas;
  const mudancas = useMudancasNaoSalvas(!saoIguais(permissoes, salvas));

  /** A mudança pode ser no acesso de quem está usando, e o menu acompanha. */
  const aoSalvar = (confirmacao) => {
    mudancas.liberar();
    atualizar();
    atualizarSessao();
    avisar(confirmacao);
  };

  return {
    leitura,
    tentarDeNovo,
    emMudanca,
    mudarAcessoDe: setEmMudanca,
    fecharJanela: () => setEmMudanca(null),
    aoSalvar,
    permissoes,
    mudarPermissoes: setRascunho,
    mudancas,
    envio,
    salvar: async () => {
      const salvou = await envio.executar(() => salvarPermissoes(permissoes));
      if (salvou) aoSalvar('Permissões salvas.');
      return salvou;
    },
    mensagem,
  };
}
