import { mudarBanco, lerBanco } from '../../banco/local';
import type { Compromisso, DadosDoCompromisso } from '../../compromissos/compromisso';

/** Todos os compromissos, de todos os tipos. No Supabase, só o admin recebe tudo. */
export async function lerCompromissos(): Promise<Compromisso[]> {
  return lerBanco().compromissos;
}

export async function criarCompromisso(dados: DadosDoCompromisso): Promise<void> {
  mudarBanco(({ compromissos }) =>
    compromissos.push({
      id: crypto.randomUUID(),
      status: 'ativo',
      motivo_cancelamento: null,
      ...dados,
    }),
  );
}

export async function alterarCompromisso(id: string, dados: DadosDoCompromisso): Promise<void> {
  mudar(id, dados);
}

export async function cancelarCompromisso(id: string, motivo: string | null): Promise<void> {
  mudar(id, { status: 'cancelado', motivo_cancelamento: motivo });
}

export async function reativarCompromisso(id: string): Promise<void> {
  mudar(id, { status: 'ativo', motivo_cancelamento: null });
}

/** Leva junto a escala e o repertório. */
export async function excluirCompromisso(id: string): Promise<void> {
  mudarBanco((banco) => {
    banco.compromissos = banco.compromissos.filter((compromisso) => compromisso.id !== id);
    banco.musica = Object.fromEntries(
      Object.entries(banco.musica).filter(([compromisso]) => compromisso !== id),
    );
  });
}

function mudar(id: string, dados: Partial<Compromisso>) {
  mudarBanco(({ compromissos }) => {
    const alvo = compromissos.find((compromisso) => compromisso.id === id);
    if (!alvo) throw new Error('Compromisso não encontrado.');
    Object.assign(alvo, dados);
  });
}
