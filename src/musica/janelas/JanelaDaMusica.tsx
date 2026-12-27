import { useState, type FormEvent } from 'react';
import { Botao } from '../../componentes/Botao';
import { Campo } from '../../componentes/Campo';
import { Janela } from '../../componentes/Janela';
import { lerMusicaDigitada, type ErrosDaMusica, type Musica } from '../repertorio';

interface Props {
  nomeDoBloco: string;
  /** Vazia quando é uma música nova. */
  musica: Musica | null;
  aoSalvar: (musica: Musica) => void;
  aoRemover: () => void;
  aoFechar: () => void;
}

export function JanelaDaMusica({ nomeDoBloco, musica, aoSalvar, aoRemover, aoFechar }: Props) {
  const [nome, setNome] = useState(musica?.nome ?? '');
  const [link, setLink] = useState(musica?.link ?? '');
  const [erros, setErros] = useState<ErrosDaMusica>({});

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    const lida = lerMusicaDigitada(nome, link);
    if ('erros' in lida) setErros(lida.erros);
    else aoSalvar(lida.musica);
  };

  return (
    <Janela titulo={`Música em ${nomeDoBloco}`} aoFechar={aoFechar}>
      <p className="tipo-apoio text-texto-secundario">Preencha o nome, o link ou os dois.</p>
      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <Campo
          rotulo="Nome"
          placeholder="Nome da música"
          autoComplete="off"
          value={nome}
          erro={erros.nome}
          onChange={(evento) => {
            setNome(evento.target.value);
            setErros({});
          }}
        />
        <Campo
          rotulo="Link"
          placeholder="https://"
          type="url"
          autoComplete="off"
          value={link}
          erro={erros.link}
          onChange={(evento) => {
            setLink(evento.target.value);
            setErros({});
          }}
        />
        <div className="flex flex-col gap-2.5">
          <Botao type="submit" larguraTotal>
            Salvar música
          </Botao>
          {musica ? (
            <Botao variante="discreto" icone="lixeira" larguraTotal onClick={aoRemover}>
              Remover música
            </Botao>
          ) : (
            <Botao variante="discreto" larguraTotal onClick={aoFechar}>
              Cancelar
            </Botao>
          )}
        </div>
      </form>
    </Janela>
  );
}
