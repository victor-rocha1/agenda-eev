-- Textos que a liderança muda sem mexer no código. Cada linha é um lugar do site.

create table public.textos (
  codigo text primary key,
  valor text not null constraint valor_preenchido check (btrim(valor) <> '')
);
comment on table public.textos is 'Títulos do site. As linhas só mudam junto com o código.';
comment on column public.textos.codigo is 'Onde o texto aparece.';
comment on column public.textos.valor is 'O texto.';

insert into public.textos (codigo, valor) values
  ('agenda_leve', 'agenda'),
  ('agenda_forte', 'Espírito em Verdade'),
  ('whatsapp_titulo', 'Agenda do Ministério');

revoke all on table public.textos from public, anon, authenticated;
grant select on table public.textos to anon, authenticated;
grant update (valor) on table public.textos to authenticated;
alter table public.textos enable row level security;
create policy "Todo mundo lê" on public.textos for select to anon, authenticated using (true);
create policy "Quem muda os textos altera" on public.textos
  for update to authenticated using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));
