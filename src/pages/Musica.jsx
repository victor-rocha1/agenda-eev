import { useMatch, useSearchParams } from 'react-router';
import Title from '../assets/components/Title/Title';
import { Filter } from '../assets/components/Choice/Choice';
import { SelectField } from '../assets/components/Field/Field';
import Message from '../assets/components/Message/Message';
import { useCloseModal } from '../assets/components/Modal/Modal';
import Page from '../assets/components/Page/Page';
import DetalheDoCompromisso from '../assets/sections/DetalheDoCompromisso/DetalheDoCompromisso';
import ListaDeCompromissos, {
  Carregamento,
} from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import Topo from '../assets/sections/Topo/Topo';
import { lerCompromissosDaMusica } from '../data/musica';
import { useSessao } from '../data/sessao';
import NaoEncontrado from './NaoEncontrado';
import { tagsParaFiltrar } from '../utils/cadastros';
import { anteriores, futuros, tagEhDaMusica } from '../utils/compromissos';
import { enderecoDe, ENDERECOS } from '../utils/enderecos';
import { useAgora, useLeitura } from '../utils/hooks';
import { estaNaEscala, quemEstaNasEscalas } from '../utils/repertorio';

export default function Musica() {
  const musica = useMusica();
  const { filtros, detalhe } = musica;
  if (musica.detalheNaoEncontrado) return <NaoEncontrado />;

  return (
    <>
      <Topo>
        <Title leve="equipe de" forte="Música">
          {filtros.periodo === 'anteriores'
            ? 'Compromissos que já passaram, do mais recente ao mais antigo.'
            : 'Escala e repertório dos próximos compromissos.'}
        </Title>
      </Topo>

      <Page>
        <Filtros
          tags={musica.tags}
          filtros={filtros}
          nomes={musica.nomes}
          aoMudar={musica.mudarFiltros}
        />
        <Carregamento
          leitura={musica.leitura}
          oQue="os compromissos"
          aoTentarDeNovo={musica.tentarDeNovo}
        >
          {() => (
            <Lista
              filtros={filtros}
              compromissos={musica.compromissos}
              endereco={musica.endereco}
            />
          )}
        </Carregamento>
      </Page>

      {detalhe && (
        <DetalheDoCompromisso
          key={detalhe.id}
          compromisso={detalhe}
          aoFechar={musica.fecharDetalhe}
        />
      )}
    </>
  );
}

const PERIODOS = [
  { valor: 'proximos', rotulo: 'Próximos' },
  { valor: 'anteriores', rotulo: 'Anteriores' },
];

function Filtros({ tags, filtros, nomes, aoMudar }) {
  return (
    <div
      role="search"
      aria-label="Filtros"
      className="flex flex-wrap gap-3 lg:items-end lg:gap-x-4"
    >
      <Filter
        rotulo="Tipo de compromisso"
        opcoes={[
          { valor: 'todos', rotulo: 'Todos' },
          ...tags.map(({ codigo, nome }) => ({ valor: codigo, rotulo: nome })),
        ]}
        valor={filtros.tipo}
        aoMudar={(tipo) => aoMudar({ tipo })}
      />
      <Filter
        rotulo="Período"
        opcoes={PERIODOS}
        valor={filtros.periodo}
        aoMudar={(periodo) => aoMudar({ periodo })}
      />
      <div className="w-full lg:w-60 xl:ml-auto">
        <SelectField
          rotulo="Quem está na escala"
          value={filtros.escala}
          onChange={(evento) => aoMudar({ escala: evento.target.value })}
        >
          <option value="todos">Todos</option>
          <option value="eu">Eu</option>
          {nomes.map(({ valor, nome }) => (
            <option key={valor} value={valor}>
              {nome}
            </option>
          ))}
        </SelectField>
      </div>
    </div>
  );
}

function Lista({ filtros, ...lista }) {
  if (lista.compromissos.length > 0) return <ListaDeCompromissos {...lista} />;
  if (filtros.tipo !== 'todos' || filtros.escala !== 'todos')
    return <Message>Nenhum compromisso com esses filtros</Message>;
  return (
    <Message>
      {filtros.periodo === 'anteriores'
        ? 'Nenhum compromisso anterior'
        : 'Nenhum compromisso marcado'}
    </Message>
  );
}

/** Lista, filtros e detalhe da Equipe de Música. */
function useMusica() {
  const agora = useAgora();
  const { pessoa } = useSessao();
  const { leitura, tentarDeNovo } = useLeitura(lerCompromissosDaMusica);
  // Os filtros ficam no endereço, para continuarem iguais quando a pessoa volta do repertório.
  const [busca, setBusca] = useSearchParams();
  const { compromissos = [], musicos = [], tags = [] } = leitura.dados ?? {};
  // Quem está usando já aparece como "Eu".
  const nomes = quemEstaNasEscalas(
    compromissos.map(({ escala }) => escala),
    musicos,
  ).filter(({ valor }) => valor !== pessoa.id);
  const escala = busca.get('escala');
  const filtros = {
    tipo: busca.get('tipo') ?? 'todos',
    periodo: busca.get('periodo') === 'anteriores' ? 'anteriores' : 'proximos',
    escala: escala === 'eu' || nomes.some(({ valor }) => valor === escala) ? escala : 'todos',
  };
  const filtroNoEndereco = busca.size > 0 ? `?${busca}` : '';
  const idDoDetalhe = useMatch(ENDERECOS.detalheDaMusica)?.params.id;
  const fecharDetalhe = useCloseModal(ENDERECOS.musica);

  const naEscala = filtros.escala === 'eu' ? pessoa.id : filtros.escala;
  const escolhidos = compromissos.filter(
    (compromisso) =>
      (filtros.tipo === 'todos' || filtros.tipo === compromisso.tipo) &&
      (naEscala === 'todos' || estaNaEscala(compromisso.escala, naEscala, musicos)),
  );
  const detalhe = compromissos.find(({ id }) => id === idDoDetalhe);

  return {
    leitura,
    tentarDeNovo,
    tags: tagsParaFiltrar(tags, compromissos).filter(tagEhDaMusica),
    filtros,
    nomes,
    mudarFiltros: (novos) => {
      const mudados = { ...filtros, ...novos };
      setBusca(
        {
          ...(mudados.tipo !== 'todos' && { tipo: mudados.tipo }),
          ...(mudados.periodo !== 'proximos' && { periodo: mudados.periodo }),
          ...(mudados.escala !== 'todos' && { escala: mudados.escala }),
        },
        { replace: true },
      );
    },
    compromissos:
      filtros.periodo === 'anteriores' ? anteriores(escolhidos, agora) : futuros(escolhidos, agora),
    /** Ensaio e reunião abrem só o detalhe, por cima da lista. */
    endereco: ({ id, tag }) =>
      tag.tem_repertorio
        ? enderecoDe('repertorio', id)
        : enderecoDe('detalheDaMusica', id) + filtroNoEndereco,
    detalhe,
    detalheNaoEncontrado: leitura.situacao === 'pronta' && idDoDetalhe !== undefined && !detalhe,
    fecharDetalhe,
  };
}
