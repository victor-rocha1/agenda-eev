import { useState, type ReactNode } from 'react';
import { recomecarBanco } from '../banco/local';
import {
  guardarNome,
  guardarPerfil,
  lerPerfil,
  lerPessoa,
  PERFIS,
  recomecarPerfis,
  type Perfil,
} from './perfis-de-teste';
import { ContextoDaSessao, type Sessao } from './sessao';

/*
 * Só existe no ambiente local, enquanto o login com Google não entra. Troca de pessoa sem senha,
 * para dar para usar a Música e a Administração. Não vai para a versão publicada.
 */
export function SessaoDeTeste({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState(lerPerfil);
  const [pessoa, setPessoa] = useState(() => lerPessoa());
  const trocar = (novo: Perfil) => {
    guardarPerfil(novo);
    setPerfil(novo);
    setPessoa(lerPessoa(novo));
  };
  const recomecar = () => {
    recomecarBanco();
    recomecarPerfis();
    window.location.reload();
  };

  const sessao: Sessao = {
    pessoa,
    // Quem entra pela primeira vez é usuário comum.
    entrar: async () => trocar('Membro'),
    sair: async () => trocar('Visitante'),
    mudarNome: async (nome) => {
      guardarNome(nome);
      setPessoa(lerPessoa());
    },
    excluirConta: async () => {
      if (perfil === 'Admin') return 'unico-admin';
      trocar('Visitante');
      return 'excluida';
    },
  };

  return (
    <ContextoDaSessao value={sessao}>
      {children}
      <aside
        aria-label="Perfil de teste"
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-dashed border-borda-controle px-5 py-3 tipo-apoio text-texto-secundario"
      >
        <label className="flex items-center gap-2">
          Só no ambiente local. Ver como
          <select
            value={perfil}
            onChange={(evento) => trocar(evento.target.value as Perfil)}
            className="h-11 rounded-controle border border-borda-controle bg-fundo-base px-2 text-texto-principal"
          >
            {PERFIS.map((nome) => (
              <option key={nome}>{nome}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={recomecar} className="h-11 underline underline-offset-4">
          Recomeçar os exemplos
        </button>
      </aside>
    </ContextoDaSessao>
  );
}
