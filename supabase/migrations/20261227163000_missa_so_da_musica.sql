-- Pedido do Victor em 27/12/2026: as missas da escala são só da equipe de música. As de todos, como
-- Páscoa e tríduos, continuam na agenda pública. A coluna participantes já dizia isso nas reuniões.

alter table public.compromissos
  drop constraint participantes_so_em_reuniao,
  add constraint participantes_so_em_reuniao check (
    case tipo
      when 'reuniao' then participantes is not null
      when 'missa' then participantes is null or participantes = 'musica'
      else participantes is null
    end
  );

comment on column public.compromissos.participantes is
  'Quem participa e, por isso, quem vê. Em reunião é obrigatório. Em missa, vazio é para todos e musica é só para a equipe. Nos outros tipos fica vazio.';

create or replace view public.agenda_publica with (security_barrier = true) as
  select id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, status, motivo_cancelamento
  from public.compromissos
  where (tipo in ('missa', 'noite_louvor', 'intercessao', 'evento', 'missao') and participantes is null)
    or (tipo = 'reuniao' and participantes = 'todos');
