import { useCallback, useLayoutEffect } from 'react';
import { useParams } from 'react-router';
import { useLeitura } from '../banco/useLeitura';
import { Botao } from '../componentes/Botao';
import { Conteudo } from '../componentes/Conteudo';
import { useFecharJanela } from '../componentes/LinkDeJanela';
import { MensagemRapida } from '../componentes/MensagemRapida';
import { CorpoDaPagina } from '../componentes/Pagina';
import { SeloExigePreparo, TagCancelado, TagDeTipo } from '../componentes/Tag';
import { TopoDaPagina } from '../componentes/Topo';
import { formatarData, formatarPeriodo } from '../datas/brasilia';
import { ENDERECOS } from '../enderecos';
import { useControladorDoRepertorio } from '../musica/controladores/useControladorDoRepertorio';
import { lerMusica, type MusicaDoCompromisso } from '../musica/dados/fonte';
import { JanelasDoRepertorio } from '../musica/janelas/JanelasDoRepertorio';
import { SecaoDaCifra } from '../musica/secoes/SecaoDaCifra';
import { SecaoDaEscala } from '../musica/secoes/SecaoDaEscala';
import { SecaoDoRepertorio } from '../musica/secoes/SecaoDoRepertorio';
import { PaginaNaoEncontrada } from './PaginaNaoEncontrada';

export function PaginaDoRepertorio() {
  const { id = '' } = useParams();
  const { leitura, tentarDeNovo } = useLeitura(useCallback(() => lerMusica(id), [id]));
  // Quem vem do meio da lista começa pelo alto desta página. As chaves importam: no Chrome novo
  // scrollTo devolve uma promessa, e o React não aceita isso como retorno.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (leitura.situacao === 'pronta') {
    return leitura.dados ? <Repertorio key={id} dados={leitura.dados} /> : <PaginaNaoEncontrada />;
  }
  return (
    <>
      <TopoDaPagina titulo="Escala e repertório">{null}</TopoDaPagina>
      <CorpoDaPagina>
        <Conteudo leitura={leitura} oQue="a escala e o repertório" aoTentarDeNovo={tentarDeNovo}>
          {() => null}
        </Conteudo>
      </CorpoDaPagina>
    </>
  );
}

function Repertorio({ dados }: { dados: MusicaDoCompromisso }) {
  const { compromisso, musicos } = dados;
  const { titulo, tipo, data, hora_inicio, hora_fim, local, exige_preparo } = compromisso;
  const cancelado = compromisso.status === 'cancelado';
  const controlador = useControladorDoRepertorio(dados);
  const { rascunho } = controlador;
  const voltar = useFecharJanela(ENDERECOS.musica);

  return (
    <>
      <TopoDaPagina titulo={titulo} riscado={cancelado}>
        {formatarData(data)}, {formatarPeriodo(hora_inicio, hora_fim)}, {local}
      </TopoDaPagina>

      <CorpoDaPagina>
        <div className="flex flex-col items-start gap-2 lg:flex-row lg:items-center lg:gap-4">
          <div className="-ml-3 lg:-ml-3.5">
            <Botao variante="discreto" tamanho="compacto" icone="esquerda" onClick={voltar}>
              Voltar para a lista
            </Botao>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TagDeTipo tipo={tipo} />
            {exige_preparo && <SeloExigePreparo />}
            {cancelado && <TagCancelado />}
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex min-w-0 flex-col gap-6 lg:order-2 lg:gap-4">
            <Botao icone="copiar" larguraTotal onClick={controlador.copiar}>
              <span>
                Copiar escala e repertório<span className="hidden xl:inline"> para WhatsApp</span>
              </span>
            </Botao>
            <SecaoDaEscala
              escala={rascunho.escala}
              musicos={musicos}
              aoMudar={controlador.mudarEscala}
            />
            <SecaoDaCifra
              digitado={rascunho.link_cifra}
              erro={controlador.erros.link_cifra}
              aoMudar={controlador.mudarCifra}
              aoCopiar={controlador.avisar}
            />
          </div>
          <SecaoDoRepertorio controlador={controlador} />
        </div>
      </CorpoDaPagina>

      <JanelasDoRepertorio compromisso={compromisso} controlador={controlador} />
      <MensagemRapida {...controlador.mensagem} />
    </>
  );
}
