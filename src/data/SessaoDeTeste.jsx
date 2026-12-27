import { useState } from 'react';
import { ehUnicoLider } from './acessos';
import { PESSOAS } from './acessosIniciais';
import { lerBanco, mudarBanco, recomecarBanco } from './bancoLocal';
import {
  entrarComo,
  guardarNome,
  lerPessoa,
  recomecarPessoa,
  virarVisitante,
} from './pessoaDeTeste';
import { ContextoDaSessao } from './sessao';

/*
 * Só existe no ambiente local, enquanto o login com Google não entra. Troca de pessoa sem senha,
 * para dar para usar a Música e a Liderança. Não vai para a versão publicada.
 */
export function SessaoDeTeste({ children }) {
  const [pessoa, setPessoa] = useState(lerPessoa);
  const atualizar = () => setPessoa(lerPessoa());
  const trocar = (id) => {
    entrarComo(id);
    atualizar();
  };
  const sair = async () => {
    virarVisitante();
    atualizar();
  };

  const sessao = {
    pessoa,
    atualizar,
    // Quem entra pela primeira vez é Membro.
    entrar: async () => {
      const joao = PESSOAS.find(({ id }) => id === 'joao');
      mudarBanco(({ pessoas }) => {
        if (!pessoas.some(({ id }) => id === joao.id)) pessoas.push(joao);
      });
      trocar(joao.id);
    },
    sair,
    mudarNome: async (nome) => {
      guardarNome(nome);
      atualizar();
    },
    excluirConta: async () => {
      if (ehUnicoLider(lerBanco().pessoas, pessoa.id)) return 'unico-lider';
      mudarBanco((banco) => {
        banco.pessoas = banco.pessoas.filter(({ id }) => id !== pessoa.id);
      });
      await sair();
      return 'excluida';
    },
  };

  return (
    <ContextoDaSessao value={sessao}>
      {children}
      <VerComo atual={pessoa?.id} aoTrocar={trocar} />
    </ContextoDaSessao>
  );
}

function VerComo({ atual = 'visitante', aoTrocar }) {
  const recomecar = () => {
    recomecarBanco();
    recomecarPessoa();
    window.location.reload();
  };
  return (
    <aside
      aria-label="Pessoa de teste"
      className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-dashed border-borda-controle px-5 py-3 tipo-apoio text-texto-secundario"
    >
      <label className="flex items-center gap-2">
        Só no ambiente local. Ver como
        <select
          value={atual}
          onChange={(evento) => aoTrocar(evento.target.value)}
          className="h-11 rounded-controle border border-borda-controle bg-fundo-base px-2 text-texto-principal"
        >
          <option value="visitante">Visitante</option>
          {lerBanco().pessoas.map(({ id, nome }) => (
            <option key={id} value={id}>
              {nome}
            </option>
          ))}
        </select>
      </label>
      <button type="button" onClick={recomecar} className="h-11 underline underline-offset-4">
        Recomeçar os dados
      </button>
    </aside>
  );
}
