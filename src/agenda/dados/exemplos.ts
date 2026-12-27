import { diaEMes, hojeEmBrasilia, somarDias } from '../../datas/brasilia';
import type { CompromissoPublico } from '../compromisso';

/** Dados de exemplo das telas do Figma, contados a partir de hoje. Saem na etapa 4. */
export function compromissosDeExemplo(): CompromissoPublico[] {
  const hoje = hojeEmBrasilia();
  const criar = (
    id: string,
    emDias: number,
    dados: Partial<CompromissoPublico> & Pick<CompromissoPublico, 'titulo' | 'tipo'>,
  ): CompromissoPublico => ({
    id,
    data: somarDias(hoje, emDias),
    hora_inicio: '19:00:00',
    hora_fim: '20:30:00',
    local: 'Matriz',
    descricao: null,
    status: 'ativo',
    motivo_cancelamento: null,
    ...dados,
  });

  return [
    criar('missa-passada', -12, { titulo: 'Missa de Domingo', tipo: 'missa' }),
    criar('reuniao-do-grupo', 1, {
      titulo: 'Reunião do Grupo',
      tipo: 'reuniao',
      hora_fim: '21:00:00',
      local: 'Salão Paroquial',
    }),
    criar('missa', 1, { titulo: `Missa ${diaEMes(somarDias(hoje, 1))}`, tipo: 'missa' }),
    criar('missa-da-juventude', 2, {
      titulo: 'Missa da Juventude',
      tipo: 'missa',
      descricao: 'Missa animada pelo ministério. Convide sua família e seus amigos.',
    }),
    criar('intercessao', 5, {
      titulo: 'Noite de Intercessão',
      tipo: 'intercessao',
      hora_inicio: '20:00:00',
      hora_fim: '21:30:00',
      local: 'Capela',
    }),
    criar('noite-de-louvor', 8, {
      titulo: 'Noite de Louvor',
      tipo: 'noite_louvor',
      hora_inicio: '19:30:00',
      hora_fim: '22:00:00',
      local: 'Quadra da Paróquia',
    }),
    criar('vigilia-jovem', 14, {
      titulo: 'Vigília Jovem',
      tipo: 'noite_louvor',
      hora_inicio: '21:00:00',
      hora_fim: '23:00:00',
      local: 'Capela',
      status: 'cancelado',
      motivo_cancelamento: 'A capela estará em reforma nesse dia.',
    }),
    criar('missao-na-comunidade', 16, {
      titulo: 'Missão na Comunidade',
      tipo: 'missao',
      hora_inicio: '08:00:00',
      hora_fim: '12:00:00',
      local: 'Praça da Matriz',
    }),
  ];
}
