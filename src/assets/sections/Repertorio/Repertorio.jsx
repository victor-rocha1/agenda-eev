import { ErrorText } from '../../components/Message/Message';
import Button, { IconButton, IconLink, NOVA_ABA } from '../../components/Button/Button';
import { Options } from '../../components/Choice/Choice';
import Icon from '../../components/Icon/Icon';
import { chamarMusica, encurtarLink, MODELOS, pular } from '../../../utils/repertorio';

const OPCOES_DE_MODELO = Object.keys(MODELOS).map((valor) => ({
  valor,
  rotulo: MODELOS[valor].rotulo,
}));

export default function Repertorio({ controlador, podeMudar }) {
  const { rascunho, erros, abrirJanela, mudarBlocos } = controlador;
  const { modelo, blocos } = rascunho;
  const naTela = blocos.filter((bloco) => !bloco.pulado);
  const pulados = blocos.filter((bloco) => bloco.pulado);
  const mudarPulo = (id, pulado) => mudarBlocos(pular(blocos, id, pulado));

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="tipo-secao">Repertório</h2>
        {podeMudar && (
          <>
            <div className="xl:ml-auto">
              <Button
                variante="discreto"
                tamanho="compacto"
                icone="lista"
                disabled={naTela.length === 0}
                onClick={() => abrirJanela({ qual: 'ordem' })}
              >
                Reordenar
              </Button>
            </div>
            <div className="w-full xl:w-auto">
              <Options
                rotulo="Modelo do repertório"
                opcoes={OPCOES_DE_MODELO}
                valor={modelo}
                aoMudar={controlador.escolherModelo}
              />
            </div>
          </>
        )}
      </div>
      {erros.modelo && <ErrorText>{erros.modelo}</ErrorText>}

      {modelo ? (
        <Lista>
          {naTela.map((bloco) => (
            <BlocoDoRepertorio
              key={bloco.id}
              bloco={bloco}
              podeMudar={podeMudar}
              aoAdicionar={() => abrirJanela({ qual: 'musica', bloco, musica: null })}
              aoEditar={(musica) => abrirJanela({ qual: 'musica', bloco, musica })}
              aoPular={() => mudarPulo(bloco.id, true)}
            />
          ))}
        </Lista>
      ) : (
        <p className="tipo-apoio text-texto-secundario">
          {podeMudar
            ? 'Escolha Missa ou Noite de Louvor para começar com as partes prontas.'
            : 'O repertório ainda não foi montado.'}
        </p>
      )}

      {podeMudar && pulados.length > 0 && (
        <>
          <h3 className="tipo-rotulo text-texto-secundario">Não vai ter neste dia</h3>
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

      {podeMudar && modelo && (
        <Button
          variante="secundario"
          icone="mais"
          larguraTotal
          onClick={() => abrirJanela({ qual: 'bloco' })}
        >
          Adicionar bloco
        </Button>
      )}
      {controlador.erroAoSalvar && <ErrorText>{controlador.erroAoSalvar}</ErrorText>}
      {podeMudar && (
        <Button
          variante="secundario"
          icone="check"
          larguraTotal
          disabled={!controlador.mudou}
          carregando={controlador.salvando}
          onClick={() => controlador.salvar()}
        >
          Salvar alterações
        </Button>
      )}
    </section>
  );
}

function Lista({ children }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}

const MOLDURA = 'animate-entrar rounded-card border border-borda-sutil bg-fundo-superficie p-2';

function BlocoDoRepertorio({ bloco, podeMudar, aoAdicionar, aoEditar, aoPular }) {
  const { nome, musicas } = bloco;
  return (
    <li className={`${MOLDURA} flex flex-col gap-1.5 xl:flex-row xl:gap-4 xl:p-3`}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 pl-1.5 xl:w-55 xl:shrink-0 xl:flex-col xl:items-start xl:justify-start xl:gap-1 xl:pt-1.5">
        <h3 className="flex min-w-0">
          <NomeDoBloco bloco={bloco} />
        </h3>
        {podeMudar && (
          <div className="ml-auto flex xl:-ml-3.5">
            <Button
              variante="discreto"
              tamanho="compacto"
              icone="mais"
              aria-label={`Adicionar música em ${nome}`}
              onClick={aoAdicionar}
            >
              Música
            </Button>
            <Button
              variante="discreto"
              tamanho="compacto"
              aria-label={`Não vai ter ${nome}`}
              onClick={aoPular}
            >
              Não vai ter
            </Button>
          </div>
        )}
      </div>
      {musicas.length > 0 && (
        <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
          {musicas.map((musica) => (
            <LinhaDaMusica
              key={musica.id}
              musica={musica}
              aoEditar={podeMudar && (() => aoEditar(musica))}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function LinhaDaMusica({ musica, aoEditar }) {
  const { nome, link } = musica;
  const chamada = chamarMusica(musica);
  return (
    <li className="animate-entrar flex min-h-12 items-center gap-2 rounded-controle bg-fundo-elevado py-1.5 pr-1 pl-3 lg:min-h-15 lg:gap-3 lg:py-2 lg:pl-3.5">
      <Icon nome={link ? 'video' : 'musica'} className="size-4 text-texto-secundario" />
      <div className="flex min-w-0 flex-1 flex-col">
        {nome && <span className="tipo-forte break-words">{nome}</span>}
        {link && (
          <a
            href={link}
            {...NOVA_ABA}
            className="toque flex tipo-apoio text-texto-link underline underline-offset-2"
          >
            <span className="truncate">{encurtarLink(link)}</span>
          </a>
        )}
      </div>
      <div className="flex">
        {link && <IconLink icone="abrir" rotulo={`Abrir ${chamada} em outra aba`} para={link} />}
        {aoEditar && <IconButton icone="editar" rotulo={`Editar ${chamada}`} onClick={aoEditar} />}
      </div>
    </li>
  );
}

function BlocoPulado({ bloco, aoTrazer }) {
  return (
    <li
      className={`${MOLDURA} flex items-center justify-between gap-2 pl-3.5 lg:min-h-17 xl:px-4.5`}
    >
      <span className="min-w-0 tipo-rotulo break-words text-texto-secundario">{bloco.nome}</span>
      <Button
        variante="discreto"
        tamanho="compacto"
        icone="desfazer"
        aria-label={`Trazer ${bloco.nome} de volta`}
        onClick={aoTrazer}
      >
        Trazer de volta
      </Button>
    </li>
  );
}

/** As partes da Noite de Louvor têm cor própria no Figma. As da Missa são só texto. */
const CORES = {
  Marianas: 'bg-tag-missa-fundo text-tag-missa-texto',
  Animadas: 'bg-tag-reuniao-fundo text-tag-reuniao-texto',
  Oração: 'bg-tag-evento-fundo text-tag-evento-texto',
};

export function NomeDoBloco({ bloco: { nome, extra } }) {
  const cores = extra ? undefined : CORES[nome];
  return (
    <span
      className={`tipo-rotulo break-words ${cores ? `w-fit rounded-tag px-2.5 py-1 ${cores}` : ''}`}
    >
      {nome}
    </span>
  );
}
