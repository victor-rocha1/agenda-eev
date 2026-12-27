-- Mesma visão, agora com Intercessão. "create or replace" mantém as permissões que ela já tinha.

create or replace view public.agenda_publica with (security_barrier = true) as
  select id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, status, motivo_cancelamento
  from public.compromissos
  where tipo in ('missa', 'noite_louvor', 'intercessao', 'missao')
    or (tipo = 'reuniao' and participantes = 'todos');
