import Button from '../../components/Button/Button';
import { Checkbox } from '../../components/Choice/Choice';
import { ErrorText } from '../../components/Message/Message';
import { SectionTitle } from '../../components/Page/Page';
import Table, { Cell, Heading, Row } from '../../components/Table/Table';
import { marcar, temPermissao } from '../../../utils/acessos';

/* As larguras são as do Figma. */
const MEDIDAS =
  'grid-cols-[minmax(0,1fr)_54px_54px_68px] pr-1 pl-3.5 lg:grid-cols-[minmax(0,1fr)_160px_160px_160px] lg:gap-4 lg:px-5';

/** Uma linha para cada permissão e uma coluna para cada acesso. */
export default function Permissoes({
  papeis,
  funcionalidades,
  permissoes,
  envio,
  aoMudar,
  aoSalvar,
}) {
  return (
    <section className="flex flex-col gap-3 lg:gap-4">
      <SectionTitle titulo="O que cada acesso pode fazer">
        Quem não tem acesso vê só os compromissos de todos. Aqui você escolhe o resto.
      </SectionTitle>
      <Table
        nome="Permissões"
        medidas={`${MEDIDAS} py-2.5 tipo-badge lg:text-sm/5 lg:font-semibold`}
        cabecalho={
          <>
            <Heading>Permissão</Heading>
            {papeis.map(({ codigo, nome }) => (
              <Heading key={codigo} className="text-center">
                {nome}
              </Heading>
            ))}
          </>
        }
      >
        {funcionalidades.map(({ codigo: funcionalidade, nome, explicacao }) => (
          <Row key={funcionalidade} medidas={`${MEDIDAS} py-3`}>
            <Cell className="flex flex-col gap-0.5">
              <span className="tipo-rotulo lg:text-base/6">{nome}</span>
              <span className="hidden tipo-apoio text-texto-secundario lg:inline">
                {explicacao}
              </span>
            </Cell>
            {papeis.map((papel) => (
              <Cell key={papel.codigo} className="flex justify-center">
                <Checkbox
                  rotulo={`${papel.nome}: ${nome}`}
                  soCaixa
                  // O banco também recusa, para a agenda nunca ficar sem responsável.
                  disabled={papel.codigo === 'eevadm' && funcionalidade === 'gerenciar_acessos'}
                  marcado={temPermissao(permissoes, papel.codigo, funcionalidade)}
                  aoMudar={(ligada) =>
                    aoMudar(marcar(permissoes, papel.codigo, funcionalidade, ligada))
                  }
                />
              </Cell>
            ))}
          </Row>
        ))}
      </Table>
      {envio.erro && <ErrorText>{envio.erro}</ErrorText>}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <p className="tipo-apoio text-texto-secundario">
          A Liderança sempre gerencia os acessos, para a agenda nunca ficar sem responsável.
        </p>
        <Button carregando={envio.executando} onClick={() => aoSalvar()}>
          Salvar permissões
        </Button>
      </div>
    </section>
  );
}
