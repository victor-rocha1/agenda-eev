import type { ReactNode } from 'react';
import { Botao } from '../../componentes/Botao';
import { Opcoes } from '../../componentes/Opcoes';
import { BlocoDoRepertorio, BlocoPulado } from '../componentes/BlocoDoRepertorio';
import type { ControladorDoRepertorio } from '../controladores/useControladorDoRepertorio';
import { MODELOS, pular, type Modelo } from '../repertorio';

const OPCOES_DE_MODELO = (Object.keys(MODELOS) as Modelo[]).map((valor) => ({
  valor,
  rotulo: MODELOS[valor].rotulo,
}));

export function SecaoDoRepertorio({ controlador }: { controlador: ControladorDoRepertorio }) {
  const { rascunho, erros, abrirJanela, mudarBlocos } = controlador;
  const { modelo, blocos } = rascunho;
  const naTela = blocos.filter((bloco) => !bloco.pulado);
  const pulados = blocos.filter((bloco) => bloco.pulado);
  const mudarPulo = (id: string, pulado: boolean) => mudarBlocos(pular(blocos, id, pulado));

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="tipo-secao">Repertório</h2>
        <div className="xl:ml-auto">
          <Botao
            variante="discreto"
            tamanho="compacto"
            icone="lista"
            disabled={naTela.length === 0}
            onClick={() => abrirJanela({ qual: 'ordem' })}
          >
            Reordenar
          </Botao>
        </div>
        <div className="w-full xl:w-auto">
          <Opcoes
            rotulo="Modelo do repertório"
            opcoes={OPCOES_DE_MODELO}
            valor={modelo}
            aoMudar={controlador.escolherModelo}
          />
        </div>
      </div>
      {erros.modelo && (
        <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
          {erros.modelo}
        </p>
      )}

      {modelo ? (
        <Lista>
          {naTela.map((bloco) => (
            <BlocoDoRepertorio
              key={bloco.id}
              bloco={bloco}
              aoAdicionar={() => abrirJanela({ qual: 'musica', bloco, musica: null })}
              aoEditar={(musica) => abrirJanela({ qual: 'musica', bloco, musica })}
              aoPular={() => mudarPulo(bloco.id, true)}
            />
          ))}
        </Lista>
      ) : (
        <p className="tipo-apoio text-texto-secundario">
          Escolha Missa ou Noite de Louvor para começar com as partes prontas.
        </p>
      )}

      {pulados.length > 0 && (
        <>
          <h3 className="tipo-rotulo text-texto-secundario">Blocos pulados</h3>
          <Lista>
            {pulados.map((bloco) => (
              <BlocoPulado
                key={bloco.id}
                bloco={bloco}
                aoTrazer={() => mudarPulo(bloco.id, false)}
              />
            ))}
          </Lista>
        </>
      )}

      {modelo && (
        <Botao
          variante="secundario"
          icone="mais"
          larguraTotal
          onClick={() => abrirJanela({ qual: 'bloco' })}
        >
          Adicionar bloco
        </Botao>
      )}
      {controlador.erroAoSalvar && (
        <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
          {controlador.erroAoSalvar}
        </p>
      )}
      <Botao
        variante="secundario"
        icone="check"
        larguraTotal
        disabled={!controlador.mudou}
        carregando={controlador.salvando}
        onClick={() => void controlador.salvar()}
      >
        Salvar alterações
      </Botao>
    </section>
  );
}

function Lista({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}
