import type { Compromisso, Participantes, TipoDeCompromisso } from './compromisso';

/*
 * Quem vê cada compromisso, como na tabela "Tipos de compromisso" dos requisitos. Quem protege de
 * verdade é o banco. Aqui a mesma regra só explica e organiza as telas.
 */

type Alvo = Pick<Compromisso, 'tipo' | 'participantes'>;

/** Só estes têm escala e repertório. */
export function temRepertorio(tipo: TipoDeCompromisso): boolean {
  return tipo === 'missa' || tipo === 'noite_louvor' || tipo === 'missao';
}

export function ehPublico({ tipo, participantes }: Alvo): boolean {
  return temRepertorio(tipo) || tipo === 'intercessao' || participantes === 'todos';
}

export function ehDaMusica({ tipo, participantes }: Alvo): boolean {
  return temRepertorio(tipo) || tipo === 'ensaio' || participantes === 'musica';
}

export function quemVe(compromisso: Alvo): string {
  if (ehPublico(compromisso)) return 'Todos';
  return ehDaMusica(compromisso) ? 'Música e administração' : 'Só administração';
}

/** Frase do cadastro, que muda com o tipo escolhido. */
export function explicarTipo(tipo: TipoDeCompromisso): string {
  if (temRepertorio(tipo)) return 'Aparece para todos na agenda e para a equipe de música.';
  if (tipo === 'reuniao') return 'Quem vê depende de quem participa.';
  return tipo === 'ensaio'
    ? 'Aparece para músicos e administradores.'
    : 'Aparece para todos na agenda.';
}

export const PARTICIPANTES: readonly {
  valor: Participantes;
  rotulo: string;
  explicacao: string;
}[] = [
  { valor: 'todos', rotulo: 'Todos os membros', explicacao: 'Aparece para todos na agenda.' },
  {
    valor: 'musica',
    rotulo: 'Equipe de música',
    explicacao: 'Aparece para músicos e administradores.',
  },
  {
    valor: 'administracao',
    rotulo: 'Administração',
    explicacao: 'Aparece só para administradores.',
  },
];
