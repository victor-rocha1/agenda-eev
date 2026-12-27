import { Aviso } from '../../componentes/Aviso';
import { CartoesDeCompromisso } from '../../compromissos/componentes/CartoesDeCompromisso';
import type { Compromisso } from '../../compromissos/compromisso';
import { enderecoDe } from '../../enderecos';
import { TabelaDeCompromissos } from '../componentes/TabelaDeCompromissos';

interface Props {
  futuros: readonly Compromisso[];
  anteriores: readonly Compromisso[];
}

/** Primeiro o que vem pela frente. O que já passou fica embaixo, para ainda dar para corrigir. */
export function SecaoDosCompromissos({ futuros, anteriores }: Props) {
  if (futuros.length + anteriores.length === 0) {
    return <Aviso>Nenhum compromisso com esses filtros</Aviso>;
  }
  return (
    <>
      {futuros.length > 0 && <Lista nome="Próximos compromissos" compromissos={futuros} />}
      {anteriores.length > 0 && (
        <section className="flex flex-col gap-3 lg:gap-4">
          <h2 className="animate-entrar tipo-secao">Anteriores</h2>
          <Lista nome="Compromissos anteriores" compromissos={anteriores} />
        </section>
      )}
    </>
  );
}

function Lista({ nome, compromissos }: { nome: string; compromissos: readonly Compromisso[] }) {
  return (
    <>
      <div className="xl:hidden">
        <CartoesDeCompromisso
          compromissos={compromissos}
          endereco={({ id }) => enderecoDe('edicao', id)}
          comStatus
        />
      </div>
      <TabelaDeCompromissos nome={nome} compromissos={compromissos} />
    </>
  );
}
