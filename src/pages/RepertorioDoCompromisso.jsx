import { useCallback, useLayoutEffect } from 'react';
import { useParams } from 'react-router';
import Title from '../assets/components/Title/Title';
import Button from '../assets/components/Button/Button';
import { Toast } from '../assets/components/Message/Message';
import { useCloseModal } from '../assets/components/Modal/Modal';
import Page from '../assets/components/Page/Page';
import Tag, { CanceledTag, PrepTag } from '../assets/components/Tag/Tag';
import Cifra from '../assets/sections/Cifra/Cifra';
import Escala from '../assets/sections/Escala/Escala';
import { Carregamento } from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import JanelasDoRepertorio from '../assets/sections/Repertorio/JanelasDoRepertorio';
import Repertorio from '../assets/sections/Repertorio/Repertorio';
import useRepertorio from '../assets/sections/Repertorio/useRepertorio';
import Topo from '../assets/sections/Topo/Topo';
import { lerMusica } from '../data/musica';
import { usePode } from '../data/sessao';
import NaoEncontrado from './NaoEncontrado';
import { horarioELocal } from '../utils/compromissos';
import { formatarData } from '../utils/datas';
import { ENDERECOS } from '../utils/enderecos';
import { useLeitura } from '../utils/hooks';

export default function RepertorioDoCompromisso() {
  const { id = '' } = useParams();
  const { leitura, tentarDeNovo } = useLeitura(useCallback(() => lerMusica(id), [id]));
  // Quem vem do meio da lista começa pelo alto desta página. As chaves importam: no Chrome novo
  // scrollTo devolve uma promessa, e o React não aceita isso como retorno.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (leitura.situacao === 'pronta') {
    return leitura.dados ? <Conteudo key={id} dados={leitura.dados} /> : <NaoEncontrado />;
  }
  return (
    <>
      <Topo>
        <Title leve="escala e" forte="repertório" tamanho="menor">
          {null}
        </Title>
      </Topo>
      <Page>
        <Carregamento
          leitura={leitura}
          oQue="a escala e o repertório"
          aoTentarDeNovo={tentarDeNovo}
        >
          {() => null}
        </Carregamento>
      </Page>
    </>
  );
}

function Conteudo({ dados }) {
  const { compromisso, musicos } = dados;
  const { titulo, tag, data, exige_preparo } = compromisso;
  // Quem só vê a Música lê tudo, e o banco recusa a gravação.
  const podeMontar = usePode('montar_musica');
  const cancelado = compromisso.status === 'cancelado';
  const controlador = useRepertorio(dados);
  const { rascunho, area } = controlador;
  const voltar = useCloseModal(ENDERECOS.musica);

  return (
    <>
      <Topo>
        <Title leve="repertório" forte={titulo} tamanho="menor" riscado={cancelado}>
          {formatarData(data)}, {horarioELocal(compromisso)}
        </Title>
      </Topo>

      <Page>
        <div className="flex flex-col items-start gap-2 lg:flex-row lg:items-center lg:gap-4">
          <div className="-ml-3 lg:-ml-3.5">
            <Button variante="discreto" tamanho="compacto" icone="esquerda" onClick={voltar}>
              Voltar para a lista
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tag tag={tag} />
            {exige_preparo && <PrepTag />}
            {cancelado && <CanceledTag />}
          </div>
        </div>

        <div
          ref={area}
          className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_400px]"
        >
          <div className="flex min-w-0 flex-col gap-6 lg:order-2 lg:gap-4">
            <Button icone="copiar" larguraTotal onClick={controlador.copiar}>
              <span>
                Copiar escala e repertório<span className="hidden xl:inline"> para WhatsApp</span>
              </span>
            </Button>
            <Escala
              escala={rascunho.escala}
              digitado={rascunho.nome_digitado}
              erro={controlador.erros.escala}
              musicos={musicos}
              podeMudar={podeMontar}
              aoMudar={controlador.mudarEscala}
            />
            <Cifra
              digitado={rascunho.link_cifra}
              erro={controlador.erros.link_cifra}
              podeMudar={podeMontar}
              aoMudar={controlador.mudarCifra}
              aoCopiar={controlador.avisar}
            />
          </div>
          <Repertorio controlador={controlador} podeMudar={podeMontar} />
        </div>
      </Page>

      <JanelasDoRepertorio compromisso={compromisso} controlador={controlador} />
      <Toast {...controlador.mensagem} />
    </>
  );
}
