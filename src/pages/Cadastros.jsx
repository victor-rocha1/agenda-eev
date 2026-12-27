import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import Button from '../assets/components/Button/Button';
import { Toast, useToast } from '../assets/components/Message/Message';
import Page from '../assets/components/Page/Page';
import Title from '../assets/components/Title/Title';
import AbasDosCadastros from '../assets/sections/AbasDosCadastros/AbasDosCadastros';
import {
  JanelaDaTag,
  JanelaDoEndereco,
  JanelaDoModelo,
} from '../assets/sections/Cadastros/JanelasDeCadastros';
import {
  ListaDeEnderecos,
  ListaDeModelos,
  ListaDeTags,
} from '../assets/sections/Cadastros/ListasDeCadastros';
import { Carregamento } from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import Topo from '../assets/sections/Topo/Topo';
import { lerCadastros } from '../data/cadastros';
import { enderecoDoCadastro } from '../utils/enderecos';
import { useLeitura } from '../utils/hooks';

const CADASTROS = {
  tags: { novo: 'Nova tag', oQue: 'as tags', Lista: ListaDeTags, Janela: JanelaDaTag },
  enderecos: {
    novo: 'Novo endereço',
    oQue: 'os endereços',
    Lista: ListaDeEnderecos,
    Janela: JanelaDoEndereco,
  },
  modelos: {
    novo: 'Novo modelo',
    oQue: 'os modelos',
    Lista: ListaDeModelos,
    Janela: JanelaDoModelo,
  },
};

/** O que aparece para escolher no cadastro: tags, endereços e modelos de repertório. */
export default function Cadastros() {
  const { qual } = useParams();
  const { leitura, atualizar, tentarDeNovo } = useLeitura(lerCadastros);
  // Aberta com "item" vazio, a janela cria um novo.
  const [janela, setJanela] = useState(null);
  const { mensagem, avisar } = useToast();
  if (!Object.hasOwn(CADASTROS, qual)) return <Navigate to={enderecoDoCadastro('tags')} replace />;

  const { novo, oQue, Lista, Janela } = CADASTROS[qual];
  return (
    <>
      <Topo>
        <Title leve="equipe de" forte="Liderança">
          O que aparece para escolher no cadastro
          <span className="hidden lg:inline"> de compromissos</span>.
        </Title>
      </Topo>

      <Page>
        <AbasDosCadastros atual={enderecoDoCadastro(qual)}>
          <Button
            icone="mais"
            disabled={leitura.situacao !== 'pronta'}
            onClick={() => setJanela({ item: null })}
          >
            {novo}
          </Button>
        </AbasDosCadastros>
        <Carregamento leitura={leitura} oQue={oQue} aoTentarDeNovo={tentarDeNovo}>
          {(cadastros) => <Lista cadastros={cadastros} aoEditar={(item) => setJanela({ item })} />}
        </Carregamento>
      </Page>

      {janela && (
        <Janela
          item={janela.item}
          cadastros={leitura.dados}
          aoSalvar={(confirmacao) => {
            atualizar();
            avisar(confirmacao);
          }}
          aoFechar={() => setJanela(null)}
        />
      )}
      <Toast {...mensagem} />
    </>
  );
}
