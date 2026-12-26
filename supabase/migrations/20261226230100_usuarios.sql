-- HT02 e HU09: a pessoa nasce como usuário comum, e o último admin fica protegido.

create function public.criar_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- O papel nunca vem do login, nem se alguém mandar um nos dados da conta.
  insert into public.usuarios (id, email, nome)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger criar_usuario after insert on auth.users
  for each row execute function public.criar_usuario();

create function public.proteger_ultimo_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.papel = 'eevadm' and (tg_op = 'DELETE' or new.papel is distinct from 'eevadm') then
    -- Uma mudança por vez. Sem isso, dois admins saindo juntos deixariam o sistema sem nenhum.
    perform pg_advisory_xact_lock(hashtext('proteger_ultimo_admin'));
    if not exists (select from public.usuarios where papel = 'eevadm' and id <> old.id) then
      raise exception 'O último admin não pode perder o papel nem ser apagado.'
        using errcode = 'P0001', hint = 'ultimo_admin';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger proteger_ultimo_admin before update of papel or delete on public.usuarios
  for each row execute function public.proteger_ultimo_admin();
