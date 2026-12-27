import { useRef, useState, type FormEvent } from 'react';
import { Botao } from '../../componentes/Botao';
import { Campo } from '../../componentes/Campo';
import { Icone } from '../../componentes/Icone';
import { Cartao } from '../componentes/Cartao';
import type { Musico } from '../dados/fonte';
import { adicionarNome, sugerir, type NomeNaEscala } from '../repertorio';

interface Props {
  escala: readonly NomeNaEscala[];
  musicos: readonly Musico[];
  aoMudar: (escala: NomeNaEscala[]) => void;
}

export function SecaoDaEscala({ escala, musicos, aoMudar }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [digitado, setDigitado] = useState('');
  const [erro, setErro] = useState<string>();
  const sugestoes = sugerir(musicos, escala, digitado);

  const adicionar = (nome: string) => {
    const resultado = adicionarNome(escala, nome, musicos);
    // O campo continua com o foco, para a pessoa já digitar o próximo.
    campo.current?.focus();
    if ('erro' in resultado) return setErro(resultado.erro);
    aoMudar(resultado.escala);
    setDigitado('');
    setErro(undefined);
  };
  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    adicionar(digitado);
  };
  const tirar = (alvo: NomeNaEscala) => {
    aoMudar(escala.filter((item) => item !== alvo));
    // O botão some junto com o nome, e o foco precisa de um lugar por perto.
    titulo.current?.focus();
  };

  return (
    <Cartao titulo="Escala" ref={titulo}>
      {escala.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 lg:gap-2">
          {escala.map((item) => (
            <li
              key={item.usuario_id ?? item.nome}
              className="animate-entrar flex h-8 max-w-full items-center gap-1.5 rounded-full border border-borda-controle bg-fundo-elevado pr-2 pl-3 tipo-rotulo lg:h-11 lg:pr-3 lg:pl-4"
            >
              <span className="truncate">{item.nome}</span>
              <button
                type="button"
                aria-label={`Tirar ${item.nome} da escala`}
                onClick={() => tirar(item)}
                className="toque flex size-5 items-center justify-center rounded-full text-texto-secundario transition duration-200 hover:text-texto-principal active:scale-90"
              >
                <Icone nome="fechar" className="size-3.5 lg:size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={enviar} className="flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <Campo
              ref={campo}
              rotulo="Novo nome"
              placeholder="Digite um nome"
              autoComplete="off"
              value={digitado}
              erro={erro}
              onChange={(evento) => {
                setDigitado(evento.target.value);
                setErro(undefined);
              }}
            />
          </div>
          {/* Desce o tamanho do rótulo, para alinhar com o campo. */}
          <div className="pt-[calc(1lh+4px)] tipo-rotulo lg:pt-[calc(1lh+6px)] lg:*:h-12.5">
            <Botao type="submit" variante="secundario">
              Adicionar
            </Botao>
          </div>
        </div>
        {sugestoes.length > 0 && (
          <ul
            aria-label="Sugestões"
            className="animate-entrar flex max-h-55 flex-col overflow-y-auto rounded-grupo border border-borda-controle bg-fundo-base p-1"
          >
            {sugestoes.map(({ id, nome }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => adicionar(nome)}
                  className="flex h-11 w-full items-center gap-2 rounded-controle px-2.5 text-left tipo-corpo transition duration-200 hover:bg-fundo-elevado"
                >
                  <Icone nome="mais" className="size-4 text-texto-secundario" />
                  <span className="truncate">{nome}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>
    </Cartao>
  );
}
