import { Botao, NOVA_ABA } from '../../componentes/Botao';
import { BotaoIcone, LinkIcone } from '../../componentes/BotaoIcone';
import { Icone } from '../../componentes/Icone';
import { encurtarLink } from '../link';
import { chamarMusica, type BlocoNaTela, type MusicaNaTela } from '../repertorio';
import { NomeDoBloco } from './NomeDoBloco';

const MOLDURA = 'animate-entrar rounded-card border border-borda-sutil bg-fundo-superficie p-2';

interface Props {
  bloco: BlocoNaTela;
  aoAdicionar: () => void;
  aoEditar: (musica: MusicaNaTela) => void;
  aoPular: () => void;
}

export function BlocoDoRepertorio({ bloco, aoAdicionar, aoEditar, aoPular }: Props) {
  const { nome, musicas } = bloco;
  return (
    <li className={`${MOLDURA} flex flex-col gap-1.5 xl:flex-row xl:gap-4 xl:p-3`}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 pl-1.5 xl:w-55 xl:shrink-0 xl:flex-col xl:items-start xl:justify-start xl:gap-1 xl:pt-1.5">
        <h3 className="flex min-w-0">
          <NomeDoBloco bloco={bloco} />
        </h3>
        <div className="ml-auto flex xl:-ml-3.5">
          <Botao
            variante="discreto"
            tamanho="compacto"
            icone="mais"
            aria-label={`Adicionar música em ${nome}`}
            onClick={aoAdicionar}
          >
            Música
          </Botao>
          <Botao
            variante="discreto"
            tamanho="compacto"
            aria-label={`Pular ${nome}`}
            onClick={aoPular}
          >
            Pular
          </Botao>
        </div>
      </div>
      {musicas.length > 0 && (
        <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
          {musicas.map((musica) => (
            <LinhaDaMusica key={musica.id} musica={musica} aoEditar={() => aoEditar(musica)} />
          ))}
        </ul>
      )}
    </li>
  );
}

function LinhaDaMusica({ musica, aoEditar }: { musica: MusicaNaTela; aoEditar: () => void }) {
  const { nome, link } = musica;
  const chamada = chamarMusica(musica);
  return (
    <li className="animate-entrar flex min-h-12 items-center gap-2 rounded-controle bg-fundo-elevado py-1.5 pr-1 pl-3 lg:min-h-15 lg:gap-3 lg:py-2 lg:pl-3.5">
      <Icone nome={link ? 'video' : 'musica'} className="size-4 text-texto-secundario" />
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
        {link && <LinkIcone icone="abrir" rotulo={`Abrir ${chamada} em outra aba`} para={link} />}
        <BotaoIcone icone="editar" rotulo={`Editar ${chamada}`} onClick={aoEditar} />
      </div>
    </li>
  );
}

export function BlocoPulado({ bloco, aoTrazer }: { bloco: BlocoNaTela; aoTrazer: () => void }) {
  return (
    <li
      className={`${MOLDURA} flex items-center justify-between gap-2 pl-3.5 lg:min-h-17 xl:px-4.5`}
    >
      <span className="min-w-0 tipo-rotulo break-words text-texto-secundario">{bloco.nome}</span>
      <Botao
        variante="discreto"
        tamanho="compacto"
        icone="desfazer"
        aria-label={`Trazer ${bloco.nome} de volta`}
        onClick={aoTrazer}
      >
        Trazer de volta
      </Botao>
    </li>
  );
}
