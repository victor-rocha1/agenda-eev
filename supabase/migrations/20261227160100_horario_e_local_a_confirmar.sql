-- O calendário é montado antes de definir tudo: horário e local podem ficar para depois.

alter table public.compromissos
  alter column hora_inicio drop not null,
  alter column local drop not null,
  add constraint fim_so_com_inicio check (hora_fim is null or hora_inicio is not null);

comment on column public.compromissos.hora_inicio is 'Hora de início em Brasília. Vazia: a confirmar.';
comment on column public.compromissos.local is 'Onde acontece. Vazio: a confirmar.';

-- Mesma visão, agora com Evento.
create or replace view public.agenda_publica with (security_barrier = true) as
  select id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, status, motivo_cancelamento
  from public.compromissos
  where tipo in ('missa', 'noite_louvor', 'intercessao', 'evento', 'missao')
    or (tipo = 'reuniao' and participantes = 'todos');
