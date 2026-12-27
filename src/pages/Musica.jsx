import { useMatch, useSearchParams } from 'react-router';
import Title from '../assets/components/Title/Title';
import { Filter } from '../assets/components/Choice/Choice';
import Message from '../assets/components/Message/Message';
import { useCloseModal } from '../assets/components/Modal/Modal';
import Page from '../assets/components/Page/Page';
import { OPCOES_DE_TIPO } from '../assets/components/Tag/Tag';
import DetalheDoCompromisso from '../assets/sections/DetalheDoCompromisso/DetalheDoCompromisso';
import ListaDeCompromissos, {
  Carregamento,
} from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import Topo from '../assets/sections/Topo/Topo';
import { lerCompromissosDaMusica } from '../data/musica';
import NaoEncontrado from './NaoEncontrado';
import { anteriores, futuros, temRepertorio } from '../utils/compromissos';
import { enderecoDe, ENDERECOS } from '../utils/enderecos';
import { useAgora, useLeitura } from '../utils/hooks';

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
        <Filtros filtros={filtros} aoMudar={musica.mudarFiltros} />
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

const TIPOS_DO_FILTRO = [
  { valor: 'todos', rotulo: 'Todos' },
  // A Intercessão não envolve a equipe de música.
  ...OPCOES_DE_TIPO.filter(({ valor }) => valor !== 'intercessao' && valor !== 'evento'),
];
const PERIODOS = [
  { valor: 'proximos', rotulo: 'Próximos' },
  { valor: 'anteriores', rotulo: 'Anteriores' },
];

function Filtros({ filtros, aoMudar }) {
  return (
    <div
      role="search"
      aria-label="Filtros"
      className="flex gap-3 lg:flex-wrap lg:justify-between lg:gap-x-5"
    >
      <Filter
        rotulo="Tipo de compromisso"
        opcoes={TIPOS_DO_FILTRO}
        valor={filtros.tipo}
        aoMudar={(tipo) => aoMudar({ tipo })}
      />
      <Filter
        rotulo="Período"
        opcoes={PERIODOS}
        valor={filtros.periodo}
        aoMudar={(periodo) => aoMudar({ periodo })}
      />
    </div>
  );
}

function Lista({ filtros, ...lista }) {
  if (lista.compromissos.length > 0) return <ListaDeCompromissos {...lista} />;
  if (filtros.tipo !== 'todos') return <Message>Nenhum compromisso com esses filtros</Message>;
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
  const { leitura, tentarDeNovo } = useLeitura(lerCompromissosDaMusica);
  // Os filtros ficam no endereço, para continuarem iguais quando a pessoa volta do repertório.
  const [busca, setBusca] = useSearchParams();
  const filtros = {
    tipo: busca.get('tipo') ?? 'todos',
    periodo: busca.get('periodo') === 'anteriores' ? 'anteriores' : 'proximos',
  };
  const filtroNoEndereco = busca.size > 0 ? `?${busca}` : '';
  const idDoDetalhe = useMatch(ENDERECOS.detalheDaMusica)?.params.id;
  const fecharDetalhe = useCloseModal(ENDERECOS.musica);

  const compromissos = leitura.dados ?? [];
  const doTipo = compromissos.filter(
    ({ tipo }) => filtros.tipo === 'todos' || filtros.tipo === tipo,
  );
  const detalhe = compromissos.find(({ id }) => id === idDoDetalhe);

  return {
    leitura,
    tentarDeNovo,
    filtros,
    mudarFiltros: (novos) => {
      const { tipo, periodo } = { ...filtros, ...novos };
      setBusca(
        {
          ...(tipo !== 'todos' && { tipo }),
          ...(periodo !== 'proximos' && { periodo }),
        },
        { replace: true },
      );
    },
    compromissos:
      filtros.periodo === 'anteriores' ? anteriores(doTipo, agora) : futuros(doTipo, agora),
    /** Ensaio e reunião abrem só o detalhe, por cima da lista. */
    endereco: ({ id, tipo }) =>
      temRepertorio(tipo)
        ? enderecoDe('repertorio', id)
        : enderecoDe('detalheDaMusica', id) + filtroNoEndereco,
    detalhe,
    detalheNaoEncontrado: leitura.situacao === 'pronta' && idDoDetalhe !== undefined && !detalhe,
    fecharDetalhe,
  };
}
