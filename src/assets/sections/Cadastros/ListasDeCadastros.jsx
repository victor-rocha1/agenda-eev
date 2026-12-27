import { IconButton } from '../../components/Button/Button';
import Message from '../../components/Message/Message';
import Table, { Cell, Heading, Row, RowCard } from '../../components/Table/Table';
import Tag from '../../components/Tag/Tag';
import { quemVeATag } from '../../../utils/compromissos';

const APOIO = 'tipo-apoio text-texto-secundario';

export function ListaDeTags({ cadastros: { tags, modelos }, aoEditar }) {
  const nomeDoModelo = (codigo) => modelos.find((modelo) => modelo.codigo === codigo)?.nome;
  const emUsoAntes = [...tags].sort((a, b) => Number(a.arquivada) - Number(b.arquivada));
  return (
    <Lista
      nome="Tags"
      colunas={['Tag', 'Quem vê', 'Escala e repertório', 'Modelo sugerido']}
      medidas="grid-cols-[220fr_470fr_220fr_220fr_44px]"
      vazio="Nenhuma tag cadastrada ainda"
      aviso="Uma tag que já está em uso não é apagada. Ela é arquivada: some do cadastro, e os compromissos antigos continuam iguais."
      aoEditar={aoEditar}
      linhas={emUsoAntes.map((tag) => {
        const modelo = nomeDoModelo(tag.modelo);
        const etiqueta = (
          <span className="flex min-w-0 flex-wrap items-center gap-2">
            <Tag tag={tag} />
            {tag.arquivada && <span className={APOIO}>Arquivada</span>}
          </span>
        );
        return {
          item: tag,
          chave: tag.codigo,
          celulas: [
            etiqueta,
            quemVeATag(tag),
            tag.tem_repertorio ? 'Sim' : 'Não',
            modelo ?? 'Nenhum',
          ],
          cartao: (
            <>
              {etiqueta}
              <span className={APOIO}>Quem vê: {quemVeATag(tag)}</span>
              <span className={APOIO}>
                {tag.tem_repertorio ? 'Escala e repertório' : 'Sem escala'}
                {modelo && `, modelo ${modelo}`}
              </span>
            </>
          ),
        };
      })}
    />
  );
}

export function ListaDeEnderecos({ cadastros: { enderecos }, aoEditar }) {
  return (
    <Lista
      nome="Endereços"
      colunas={['Nome', 'Endereço']}
      vazio="Nenhum endereço salvo ainda"
      aviso="Apagar um endereço não muda os compromissos que já usam ele: o nome do lugar continua lá."
      aoEditar={aoEditar}
      linhas={enderecos.map((endereco) =>
        nomeETexto(endereco, endereco.id, endereco.endereco ?? 'Endereço ainda não preenchido'),
      )}
    />
  );
}

export function ListaDeModelos({ cadastros: { modelos }, aoEditar }) {
  return (
    <Lista
      nome="Modelos"
      colunas={['Modelo', 'Partes']}
      vazio="Nenhum modelo cadastrado ainda"
      aviso="Mudar um modelo vale para os próximos repertórios. Os que já foram montados continuam iguais."
      aoEditar={aoEditar}
      linhas={modelos.map((modelo) => nomeETexto(modelo, modelo.codigo, modelo.blocos.join(', ')))}
    />
  );
}

/** Linha de duas colunas: o nome em destaque e um texto. */
function nomeETexto(item, chave, texto) {
  return {
    item,
    chave,
    celulas: [
      <span key="nome" className="tipo-forte">
        {item.nome}
      </span>,
      <span key="texto" className="text-texto-secundario">
        {texto}
      </span>,
    ],
    cartao: (
      <>
        <span className="tipo-card break-words">{item.nome}</span>
        <span className={`break-words ${APOIO}`}>{texto}</span>
      </>
    ),
  };
}

/** Cartões no celular e tabela no computador, com o botão de editar em cada linha. */
function Lista({
  nome,
  colunas,
  medidas = 'grid-cols-[360fr_802fr_44px]',
  linhas,
  vazio,
  aviso,
  aoEditar,
}) {
  if (linhas.length === 0) return <Message>{vazio}</Message>;
  const grade = `${medidas} gap-4 px-5`;
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3 lg:hidden">
        {linhas.map(({ item, chave, cartao }) => (
          <RowCard
            key={chave}
            rotuloDeEditar={`Editar ${item.nome}`}
            aoEditar={() => aoEditar(item)}
          >
            {cartao}
          </RowCard>
        ))}
      </ul>
      <Table
        nome={nome}
        medidas={`${grade} py-2.5 tipo-rotulo`}
        className="hidden lg:block"
        cabecalho={
          <>
            {colunas.map((coluna) => (
              <Heading key={coluna}>{coluna}</Heading>
            ))}
            <Heading escondido>Editar</Heading>
          </>
        }
      >
        {linhas.map(({ item, chave, celulas }) => (
          <Row key={chave} medidas={`${grade} py-3`}>
            {celulas.map((celula, posicao) => (
              <Cell key={colunas[posicao]} className="tipo-apoio">
                {celula}
              </Cell>
            ))}
            <Cell>
              <IconButton
                icone="editar"
                rotulo={`Editar ${item.nome}`}
                onClick={() => aoEditar(item)}
              />
            </Cell>
          </Row>
        ))}
      </Table>
      <p className={APOIO}>{aviso}</p>
    </div>
  );
}
