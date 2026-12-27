import { useState } from 'react';
import Button, { IconButton } from '../../components/Button/Button';
import { Filter } from '../../components/Choice/Choice';
import Field from '../../components/Field/Field';
import Message from '../../components/Message/Message';
import { SectionTitle } from '../../components/Page/Page';
import Table, { Cell, Heading, Row } from '../../components/Table/Table';
import { AccessTag } from '../../components/Tag/Tag';
import { useSessao } from '../../../data/sessao';
import { codigoDoPapel, filtrarPessoas } from '../../../utils/acessos';

/** Quem já entrou no site, com o acesso de cada um. "aoMudar" recebe a pessoa escolhida. */
export default function Pessoas({ pessoas, papeis, aoMudar }) {
  const [filtros, setFiltros] = useState({ busca: '', papel: 'todos' });
  const mudar = (novos) => setFiltros((atuais) => ({ ...atuais, ...novos }));
  const { pessoa: eu } = useSessao();
  const linhas = filtrarPessoas(pessoas, filtros).map((pessoa) => {
    const codigo = codigoDoPapel(pessoa.papel);
    return {
      pessoa,
      ehVoce: pessoa.id === eu?.id,
      acesso: <AccessTag codigo={codigo} nome={papeis.find((p) => p.codigo === codigo).nome} />,
    };
  });

  return (
    <section className="flex flex-col gap-3 lg:gap-4">
      <SectionTitle titulo="Pessoas">
        Quem entra com a conta Google aparece aqui como Membro.
      </SectionTitle>
      <div role="search" aria-label="Filtros" className="flex gap-3 lg:items-end lg:gap-5">
        <div className="min-w-0 flex-[210] lg:max-w-90">
          <Field
            rotulo="Buscar pessoa"
            placeholder="Nome ou e-mail"
            autoComplete="off"
            value={filtros.busca}
            onChange={(evento) => mudar({ busca: evento.target.value })}
          />
        </div>
        <div className="flex min-w-0 flex-[128] lg:flex-none">
          <Filter
            rotulo="Acesso"
            opcoes={[
              { valor: 'todos', rotulo: 'Todos' },
              ...papeis.map(({ codigo, nome }) => ({ valor: codigo, rotulo: nome })),
            ]}
            valor={filtros.papel}
            aoMudar={(papel) => mudar({ papel })}
          />
        </div>
      </div>
      {linhas.length === 0 ? (
        <Message>Ninguém com esse nome ou acesso</Message>
      ) : (
        <>
          <ul className="flex flex-col gap-3 lg:hidden">
            {linhas.map((linha) => (
              <Cartao key={linha.pessoa.id} {...linha} aoMudar={aoMudar} />
            ))}
          </ul>
          <Tabela linhas={linhas} aoMudar={aoMudar} />
        </>
      )}
    </section>
  );
}

const Voce = () => <span className="tipo-apoio text-texto-secundario">Você</span>;

function Cartao({ pessoa, ehVoce, acesso, aoMudar }) {
  return (
    <li className="animate-entrar flex items-center gap-3 rounded-card border border-borda-sutil bg-fundo-superficie p-3.5">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 tipo-card break-words">{pessoa.nome}</span>
          {acesso}
          {ehVoce && <Voce />}
        </div>
        <span className="tipo-apoio break-words text-texto-secundario">{pessoa.email}</span>
      </div>
      <IconButton
        icone="editar"
        rotulo={`Mudar acesso de ${pessoa.nome}`}
        onClick={() => aoMudar(pessoa)}
      />
    </li>
  );
}

/* As larguras são as do Figma, e encolhem na mesma proporção em tela menor. */
const MEDIDAS = 'grid-cols-[300fr_570fr_180fr_140px] gap-4 px-5';

function Tabela({ linhas, aoMudar }) {
  return (
    <Table
      nome="Pessoas"
      medidas={`${MEDIDAS} py-2.5 tipo-rotulo`}
      className="hidden lg:block"
      cabecalho={
        <>
          <Heading>Nome</Heading>
          <Heading>E-mail</Heading>
          <Heading>Acesso</Heading>
          <Heading escondido>Mudar acesso</Heading>
        </>
      }
    >
      {linhas.map(({ pessoa, ehVoce, acesso }) => (
        <Row key={pessoa.id} medidas={`${MEDIDAS} py-3`}>
          <Cell className="flex flex-wrap items-center gap-2.5">
            <span className="min-w-0 tipo-forte break-words">{pessoa.nome}</span>
            {ehVoce && <Voce />}
          </Cell>
          <Cell className="tipo-apoio text-texto-secundario">{pessoa.email}</Cell>
          <Cell className="flex">{acesso}</Cell>
          <Cell className="flex justify-end">
            <Button
              variante="secundario"
              tamanho="compacto"
              aria-label={`Mudar acesso de ${pessoa.nome}`}
              onClick={() => aoMudar(pessoa)}
            >
              Mudar acesso
            </Button>
          </Cell>
        </Row>
      ))}
    </Table>
  );
}
