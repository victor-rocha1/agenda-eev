-- Dados de exemplo, só para o ambiente local. As datas acompanham o dia de hoje em Brasília.

do $$
begin
  if exists (select from public.compromissos) then
    raise exception 'Os dados de exemplo são só para um banco local vazio.';
  end if;
end;
$$;

with hoje as (select (now() at time zone 'America/Sao_Paulo')::date as dia)
insert into public.compromissos
  (titulo, tipo, participantes, data, hora_inicio, hora_fim, local, descricao, exige_preparo, status, motivo_cancelamento)
select e.titulo, e.tipo::public.tipo_de_compromisso, e.participantes::public.participantes_da_reuniao,
  hoje.dia + e.em_dias, e.inicio::time, e.fim::time, e.local, e.descricao, e.preparo,
  e.status::public.status_do_compromisso, e.motivo
from hoje, (values
  ('Missa de Domingo', 'missa', null, -6, '19:00', '20:30', 'Matriz', null, false, 'ativo', null),
  ('Reunião do Grupo', 'reuniao', 'todos', 1, '19:00', '21:00', 'Salão Paroquial', null, false, 'ativo', null),
  ('Missa da Juventude', 'missa', null, 2, '19:00', '20:30', 'Matriz',
    'Missa animada pelo ministério. Convide sua família e seus amigos.', true, 'ativo', null),
  ('Ensaio Geral', 'ensaio', null, 4, '20:00', '22:00', 'Salão Paroquial', null, false, 'ativo', null),
  ('Noite de Intercessão', 'intercessao', null, 5, '20:00', '21:30', 'Capela', null, false, 'ativo', null),
  ('Noite de Louvor', 'noite_louvor', null, 8, '19:30', '22:00', 'Quadra da Paróquia', null, true, 'ativo', null),
  ('Reunião de Coordenadores', 'reuniao', 'administracao', 10, '20:00', '21:30', 'Sala da coordenação', null, false, 'ativo', null),
  ('Reunião da Equipe de Música', 'reuniao', 'musica', 11, '20:00', null, 'Salão Paroquial', null, false, 'ativo', null),
  ('Vigília Jovem', 'noite_louvor', null, 14, '22:00', '02:00', 'Capela', null, false, 'cancelado', 'Chuva forte, a capela ficou alagada.'),
  ('Missão na Comunidade', 'missao', null, 16, '08:00', null, 'Praça da Matriz', null, false, 'ativo', null),
  ('Missa de Envio', 'missa', null, 40, '10:00', '11:30', 'Matriz', null, false, 'ativo', null)
) as e (titulo, tipo, participantes, em_dias, inicio, fim, local, descricao, preparo, status, motivo);

insert into public.escala (compromisso_id, nome, ordem)
select c.id, p.nome, p.ordem
from public.compromissos c, (values ('Ana', 1), ('Beto', 2), ('Clara', 3)) as p (nome, ordem)
where c.titulo = 'Missa da Juventude';

insert into public.repertorios (compromisso_id, modelo, link_cifra)
select id, 'missa', 'https://exemplo.com/cifras' from public.compromissos
where titulo = 'Missa da Juventude';

insert into public.blocos (compromisso_id, nome, ordem, extra, pulado)
select c.id, b.nome, b.ordem, b.extra, b.pulado
from public.compromissos c, (values
  ('Acendimento da Vela', 1, false, false), ('Entrada', 2, false, false),
  ('Ato Penitencial', 3, false, false), ('Hino de Louvor', 4, false, true),
  ('Ofertório', 5, false, false), ('Santo', 6, false, false), ('Cordeiro', 7, false, false),
  ('Antífona de comunhão', 8, false, false), ('Comunhão', 9, false, false),
  ('Final', 10, false, false), ('Homenagem', 11, true, false)
) as b (nome, ordem, extra, pulado)
where c.titulo = 'Missa da Juventude';

insert into public.musicas (bloco_id, nome, link, ordem)
select b.id, m.nome, m.link, m.ordem
from public.blocos b join (values
  ('Entrada', 'Canto de exemplo', null, 1),
  ('Ato Penitencial', 'Kyrie', 'https://exemplo.com/kyrie', 1),
  ('Comunhão', null, 'https://exemplo.com/comunhao', 1),
  ('Comunhão', 'Segundo canto de exemplo', null, 2)
) as m (bloco, nome, link, ordem) on m.bloco = b.nome;
