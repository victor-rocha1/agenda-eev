import type { Bloco } from '../repertorio';

/** As partes da Noite de Louvor têm cor própria no Figma. As da Missa são só texto. */
const CORES: Record<string, string> = {
  Marianas: 'bg-tag-missa-fundo text-tag-missa-texto',
  Animadas: 'bg-tag-reuniao-fundo text-tag-reuniao-texto',
  Oração: 'bg-tag-encontro-fundo text-tag-encontro-texto',
};

export function NomeDoBloco({ bloco: { nome, extra } }: { bloco: Pick<Bloco, 'nome' | 'extra'> }) {
  const cores = extra ? undefined : CORES[nome];
  return (
    <span
      className={`tipo-rotulo break-words ${cores ? `w-fit rounded-tag px-2.5 py-1 ${cores}` : ''}`}
    >
      {nome}
    </span>
  );
}
