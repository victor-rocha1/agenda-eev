import { useState, type ReactNode } from 'react';
import { recomecarBanco } from '../banco/local';
import type { Pessoa } from './papel';
import { ContextoDaSessao } from './sessao';

/*
 * Só existe no ambiente local, enquanto o login com Google não entra. Troca de pessoa sem senha,
 * para dar para usar a Música e a Administração. Não vai para a versão publicada.
 */

const CHAVE = 'agenda-eev:perfil';

const PERFIS: Record<string, Pessoa | null> = {
  Visitante: null,
  Membro: { nome: 'João', papel: null },
  Músico: { nome: 'Ana', papel: 'eev02' },
  Admin: { nome: 'Victor', papel: 'eevadm' },
};

export function SessaoDeTeste({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState(() => localStorage.getItem(CHAVE) ?? 'Admin');
  const trocar = (novo: string) => {
    localStorage.setItem(CHAVE, novo);
    setPerfil(novo);
  };
  const recomecar = () => {
    recomecarBanco();
    window.location.reload();
  };

  return (
    <ContextoDaSessao value={{ pessoa: PERFIS[perfil] ?? null, sair: () => trocar('Visitante') }}>
      {children}
      <aside
        aria-label="Perfil de teste"
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-dashed border-borda-controle px-5 py-3 tipo-apoio text-texto-secundario"
      >
        <label className="flex items-center gap-2">
          Só no ambiente local. Ver como
          <select
            value={perfil}
            onChange={(evento) => trocar(evento.target.value)}
            className="h-11 rounded-controle border border-borda-controle bg-fundo-base px-2 text-texto-principal"
          >
            {Object.keys(PERFIS).map((nome) => (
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
