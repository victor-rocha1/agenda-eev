import { useRef, useState } from 'react';
import Button from '../../components/Button/Button';
import Field from '../../components/Field/Field';
import Icon from '../../components/Icon/Icon';
import { SideCard } from '../../components/Page/Page';
import { adicionarNome, sugerir } from '../../../utils/repertorio';

export default function Escala({ escala, musicos, podeMudar, aoMudar }) {
  const titulo = useRef(null);
  const campo = useRef(null);
  const [digitado, setDigitado] = useState('');
  const [erro, setErro] = useState();
  const sugestoes = sugerir(musicos, escala, digitado);

  const adicionar = (nome) => {
    const resultado = adicionarNome(escala, nome, musicos);
    // O campo continua com o foco, para a pessoa já digitar o próximo.
    campo.current?.focus();
    if (resultado.erro) return setErro(resultado.erro);
    aoMudar(resultado.escala);
    setDigitado('');
    setErro(undefined);
  };
  const enviar = (evento) => {
    evento.preventDefault();
    adicionar(digitado);
  };
  const tirar = (alvo) => {
    aoMudar(escala.filter((item) => item !== alvo));
    // O botão some junto com o nome, e o foco precisa de um lugar por perto.
    titulo.current?.focus();
  };

  return (
    <SideCard titulo="Escala" ref={titulo}>
      {escala.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 lg:gap-2">
          {escala.map((item) => (
            <li
              key={item.usuario_id ?? item.nome}
              className={`animate-entrar flex h-8 max-w-full items-center gap-1.5 rounded-full border border-borda-controle bg-fundo-elevado pl-3 tipo-rotulo lg:h-11 lg:pl-4 ${podeMudar ? 'pr-2 lg:pr-3' : 'pr-3 lg:pr-4'}`}
            >
              <span className="truncate">{item.nome}</span>
              {podeMudar && (
                <button
                  type="button"
                  aria-label={`Tirar ${item.nome} da escala`}
                  onClick={() => tirar(item)}
                  className="toque flex size-5 items-center justify-center rounded-full text-texto-secundario transition duration-200 hover:text-texto-principal active:scale-90"
                >
                  <Icon nome="fechar" className="size-3.5 lg:size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!podeMudar && escala.length === 0 && (
        <p className="text-texto-secundario">Ninguém na escala ainda.</p>
      )}
      {podeMudar && (
        <form onSubmit={enviar} className="flex flex-col gap-2">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <Field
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
              <Button type="submit" variante="secundario">
                Adicionar
              </Button>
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
                    <Icon nome="mais" className="size-4 text-texto-secundario" />
                    <span className="truncate">{nome}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>
      )}
    </SideCard>
  );
}
