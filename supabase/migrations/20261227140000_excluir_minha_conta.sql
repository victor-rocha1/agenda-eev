-- HT10 e HU10: a pessoa apaga a própria conta, e ninguém apaga a de outra.

create function public.excluir_minha_conta() returns void
language sql security definer set search_path = '' as $$
  -- A linha em usuarios sai junto. Se for o último admin, proteger_ultimo_admin recusa e nada muda.
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.excluir_minha_conta() from public, anon, authenticated;
grant execute on function public.excluir_minha_conta() to authenticated;
