-- HT07: salva escala, link e repertório de uma vez, e recusa quando outra pessoa salvou antes.

-- Quem pode entrar na escala. A sugestão só precisa do nome, então o e-mail não sai do banco.
create function public.listar_musicos() returns table (id uuid, nome text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.nome from public.usuarios u
  where public.eh_musico() and u.papel in ('eev02', 'eevadm')
  order by u.nome;
$$;

-- "p_versao" é a versão que a pessoa abriu, ou 0 quando ainda não havia nada salvo.
-- "p_dados": {
--   "modelo", "link_cifra",
--   "escala": [{"usuario_id", "nome"}],
--   "blocos": [{"nome", "extra", "pulado", "musicas": [{"nome", "link"}]}]
-- }, tudo na ordem em que aparece na tela.
-- Devolve {"salvo": true, "versao"} ou {"salvo": false, "versao", "salvo_por", "salvo_em"}.
create function public.salvar_musica(p_compromisso uuid, p_versao int, p_dados jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_tipo public.tipo_de_compromisso;
  v_atual public.repertorios;
  v_versao int;
  v_bloco record;
  v_bloco_id uuid;
begin
  if not public.eh_musico() then
    raise exception 'Só a equipe de música salva escala e repertório.' using errcode = '42501';
  end if;

  -- A trava faz duas pessoas salvarem uma depois da outra, mesmo na primeira vez.
  select tipo into v_tipo from public.compromissos where id = p_compromisso for update;
  if not found then
    raise exception 'Compromisso não encontrado.' using errcode = 'P0002';
  end if;
  if v_tipo not in ('missa', 'noite_louvor', 'missao') then
    raise exception 'Este tipo de compromisso não tem escala nem repertório.' using errcode = '22023';
  end if;

  select * into v_atual from public.repertorios where compromisso_id = p_compromisso;
  if coalesce(v_atual.versao, 0) is distinct from p_versao then
    return jsonb_build_object(
      'salvo', false,
      'versao', coalesce(v_atual.versao, 0),
      'salvo_por', (select nome from public.usuarios where id = v_atual.atualizado_por),
      'salvo_em', v_atual.atualizado_em
    );
  end if;

  v_versao := p_versao + 1;
  insert into public.repertorios
    (compromisso_id, modelo, link_cifra, versao, atualizado_por, atualizado_em)
  values (
    p_compromisso,
    (p_dados ->> 'modelo')::public.modelo_de_repertorio,
    p_dados ->> 'link_cifra',
    v_versao,
    auth.uid(),
    now()
  )
  on conflict (compromisso_id) do update set
    modelo = excluded.modelo,
    link_cifra = excluded.link_cifra,
    versao = excluded.versao,
    atualizado_por = excluded.atualizado_por,
    atualizado_em = excluded.atualizado_em;

  delete from public.escala where compromisso_id = p_compromisso;
  insert into public.escala (compromisso_id, usuario_id, nome, ordem)
  -- Se a conta foi excluída enquanto a tela estava aberta, fica só o nome.
  select p_compromisso, u.id, item.valor ->> 'nome', item.ordem
  from jsonb_array_elements(p_dados -> 'escala') with ordinality as item (valor, ordem)
  left join public.usuarios u on u.id = (item.valor ->> 'usuario_id')::uuid;

  -- As músicas saem junto com os blocos.
  delete from public.blocos where compromisso_id = p_compromisso;
  for v_bloco in
    select item.valor, item.ordem
    from jsonb_array_elements(p_dados -> 'blocos') with ordinality as item (valor, ordem)
  loop
    insert into public.blocos (compromisso_id, nome, ordem, extra, pulado)
    values (
      p_compromisso,
      v_bloco.valor ->> 'nome',
      v_bloco.ordem,
      (v_bloco.valor ->> 'extra')::boolean,
      (v_bloco.valor ->> 'pulado')::boolean
    )
    returning id into v_bloco_id;

    insert into public.musicas (bloco_id, nome, link, ordem)
    select v_bloco_id, item.valor ->> 'nome', item.valor ->> 'link', item.ordem
    from jsonb_array_elements(v_bloco.valor -> 'musicas') with ordinality as item (valor, ordem);
  end loop;

  return jsonb_build_object('salvo', true, 'versao', v_versao);
end;
$$;

revoke all on function public.listar_musicos(), public.salvar_musica(uuid, int, jsonb)
  from public, anon, authenticated;
grant execute on function public.listar_musicos(), public.salvar_musica(uuid, int, jsonb)
  to authenticated;
