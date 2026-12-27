import { useRef, useState } from 'react';
import AddField from '../../components/AddField/AddField';
import Icon from '../../components/Icon/Icon';
import { SideCard } from '../../components/Page/Page';
import Suggestions from '../../components/Suggestions/Suggestions';
import { adicionarNome, sugerir } from '../../../utils/repertorio';

/** "digitado" é o nome que ainda não foi adicionado, e "aoMudar" recebe só o que mudou. */
export default function Escala({ escala, digitado, erro, musicos, podeMudar, aoMudar }) {
  const titulo = useRef(null);
  const campo = useRef(null);
  const [recusa, setRecusa] = useState();

  const adicionar = (nome) => {
    const resultado = adicionarNome(escala, nome, musicos);
    // O campo continua com o foco, para a pessoa já digitar o próximo.
    campo.current?.focus();
    setRecusa(resultado.erro);
    if (!resultado.erro) aoMudar({ escala: resultado.escala, nome_digitado: '' });
  };
  const tirar = (alvo) => {
    aoMudar({ escala: escala.filter((item) => item !== alvo) });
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
        <div className="flex flex-col gap-2">
          <AddField
            ref={campo}
            rotulo="Novo nome"
            placeholder="Digite um nome"
            value={digitado}
            erro={recusa ?? erro}
            onChange={(evento) => {
              aoMudar({ nome_digitado: evento.target.value });
              setRecusa(undefined);
            }}
            aoAdicionar={() => adicionar(digitado)}
          />
          <Suggestions
            opcoes={sugerir(musicos, escala, digitado)}
            icone="mais"
            aoEscolher={({ nome }) => adicionar(nome)}
          />
        </div>
      )}
    </SideCard>
  );
}
