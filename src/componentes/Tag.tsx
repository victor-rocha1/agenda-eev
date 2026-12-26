import { Icone } from './Icone';

export type TipoDeCompromisso = 'missa' | 'noite_louvor' | 'missao' | 'ensaio' | 'reuniao';

const TIPOS: Record<TipoDeCompromisso, { rotulo: string; cores: string }> = {
  missa: { rotulo: 'Missa', cores: 'bg-tag-missa-fundo text-tag-missa-texto' },
  noite_louvor: { rotulo: 'Noite de Louvor', cores: 'bg-tag-louvor-fundo text-tag-louvor-texto' },
  missao: { rotulo: 'Missão', cores: 'bg-tag-missao-fundo text-tag-missao-texto' },
  ensaio: { rotulo: 'Ensaio', cores: 'bg-tag-ensaio-fundo text-tag-ensaio-texto' },
  reuniao: { rotulo: 'Reunião', cores: 'bg-tag-reuniao-fundo text-tag-reuniao-texto' },
};

export function TagDeTipo({ tipo }: { tipo: TipoDeCompromisso }) {
  const { rotulo, cores } = TIPOS[tipo];
  return (
    <span className={`rounded-tag px-2 py-1 tipo-badge whitespace-nowrap ${cores}`}>{rotulo}</span>
  );
}

export function TagCancelado() {
  return (
    <span className="rounded-tag border border-borda-controle px-2 py-1 tipo-badge whitespace-nowrap text-texto-principal">
      [CANCELADO]
    </span>
  );
}

/** Só para a equipe. A agenda pública nunca recebe essa informação do banco. */
export function SeloExigePreparo() {
  return (
    <span className="flex items-center gap-1.5 tipo-badge whitespace-nowrap text-texto-principal">
      <Icone nome="relogio" className="size-3.5" />
      Exige preparo
    </span>
  );
}
