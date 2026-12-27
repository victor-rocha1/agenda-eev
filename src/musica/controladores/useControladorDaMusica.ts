import { useMatch, useSearchParams } from 'react-router';
import { useLeitura } from '../../banco/useLeitura';
import { useFecharJanela } from '../../componentes/LinkDeJanela';
import type { TipoDeCompromisso } from '../../compromissos/compromisso';
import { anteriores, futuros } from '../../compromissos/regras';
import { temRepertorio } from '../../compromissos/visibilidade';
import { useAgora } from '../../datas/useAgora';
import { enderecoDe, ENDERECOS } from '../../enderecos';
import { lerCompromissosDaMusica } from '../dados/fonte';

export interface Filtros {
  tipo: TipoDeCompromisso | 'todos';
  periodo: 'proximos' | 'anteriores';
}

/** Lista, filtros e detalhe da Equipe de Música. */
export function useControladorDaMusica() {
  const agora = useAgora();
  const { leitura, tentarDeNovo } = useLeitura(lerCompromissosDaMusica);
  // Os filtros ficam no endereço, para continuarem iguais quando a pessoa volta do repertório.
  const [busca, setBusca] = useSearchParams();
  const filtros: Filtros = {
    tipo: (busca.get('tipo') as TipoDeCompromisso | null) ?? 'todos',
    periodo: busca.get('periodo') === 'anteriores' ? 'anteriores' : 'proximos',
  };
  const filtroNoEndereco = busca.size > 0 ? `?${busca}` : '';
  const idDoDetalhe = useMatch(ENDERECOS.detalheDaMusica)?.params.id;
  const fecharDetalhe = useFecharJanela(ENDERECOS.musica);

  const compromissos = leitura.dados ?? [];
  const doTipo = compromissos.filter(
    ({ tipo }) => filtros.tipo === 'todos' || filtros.tipo === tipo,
  );
  const detalhe = compromissos.find(({ id }) => id === idDoDetalhe);

  return {
    leitura,
    tentarDeNovo,
    filtros,
    mudarFiltros: (novos: Partial<Filtros>) => {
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
    endereco: ({ id, tipo }: { id: string; tipo: TipoDeCompromisso }) =>
      temRepertorio(tipo)
        ? enderecoDe('repertorio', id)
        : enderecoDe('detalheDaMusica', id) + filtroNoEndereco,
    detalhe,
    detalheNaoEncontrado: leitura.situacao === 'pronta' && idDoDetalhe !== undefined && !detalhe,
    fecharDetalhe,
  };
}
