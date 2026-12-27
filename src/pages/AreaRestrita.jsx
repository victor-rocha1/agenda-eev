import { useEffect } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router';
import Page from '../assets/components/Page/Page';
import Title from '../assets/components/Title/Title';
import { Carregamento } from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import Topo from '../assets/sections/Topo/Topo';
import { usePode, useSessao } from '../data/sessao';
import { ENDERECOS } from '../utils/enderecos';

/**
 * Quem não tem a permissão volta para a agenda. É só conforto: quem protege os dados é o banco, que
 * recusa a leitura mesmo que alguém burle a tela. "naJanela" é para o que abre por cima da agenda.
 */
export default function AreaRestrita({ permissao, naJanela }) {
  return <Porta aberta={usePode(permissao)} naJanela={naJanela} />;
}

/** Páginas de qualquer pessoa que entrou. */
export function SoQuemEntrou() {
  return <Porta aberta={useSessao().pessoa !== null} />;
}

function Porta({ aberta, naJanela = false }) {
  const { situacao, tentarDeNovo } = useSessao();
  if (aberta) return <Outlet />;
  if (situacao === 'pronta') return <Navigate to={ENDERECOS.agenda} replace />;
  if (naJanela) return null;
  return (
    <>
      <Topo>
        <Title leve="só um" forte="Momento">
          Estamos conferindo o seu acesso.
        </Title>
      </Topo>
      <Page>
        <Carregamento leitura={{ situacao }} oQue="o seu acesso" aoTentarDeNovo={tentarDeNovo} />
      </Page>
    </>
  );
}

/**
 * "Sair" é um endereço, e não só um botão, para a tela com mudanças não salvas perguntar antes, como
 * em qualquer outra saída.
 */
export function Saida() {
  const { sair } = useSessao();
  const navegar = useNavigate();
  useEffect(() => {
    sair()
      // Sem internet a pessoa continua dentro, e o nome dela no topo mostra isso.
      .catch(() => undefined)
      .finally(() => navegar(ENDERECOS.agenda, { replace: true }));
    // Só ao abrir o endereço.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
