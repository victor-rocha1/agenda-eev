-- HT09: histórico interno de mudanças em compromissos, sem tela na primeira versão.

create function public.registrar_acao() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  acao text;
begin
  if tg_op = 'INSERT' then
    acao := 'criou';
  elsif tg_op = 'DELETE' then
    acao := 'excluiu';
  elsif to_jsonb(old) - 'atualizado_em' = to_jsonb(new) - 'atualizado_em' then
    return null; -- Salvou sem mudar nada.
  elsif old.status = 'ativo' and new.status = 'cancelado' then
    acao := 'cancelou';
  elsif old.status = 'cancelado' and new.status = 'ativo' then
    acao := 'reativou';
  else
    acao := 'alterou';
  end if;

  insert into public.registros (usuario_id, acao, compromisso_id, titulo)
  values (
    -- Fica vazio quando a mudança é feita direto no painel do banco.
    (select id from public.usuarios where id = auth.uid()),
    acao,
    coalesce(new.id, old.id),
    coalesce(new.titulo, old.titulo)
  );
  return null;
end;
$$;

create trigger registrar_acao after insert or update or delete on public.compromissos
  for each row execute function public.registrar_acao();
