-- Uma permissão só para o que a liderança escolhe: tags, endereços, modelos e textos.

insert into public.permissoes (papel, funcionalidade)
select papel, 'mudar_textos' from public.permissoes where funcionalidade = 'gerenciar_cadastros'
on conflict do nothing;

alter policy "Quem gerencia cadastros cria" on public.tags
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros altera" on public.tags
  using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros exclui" on public.tags
  using ((select public.pode('mudar_textos')));

alter policy "Quem gerencia cadastros cria" on public.enderecos
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros altera" on public.enderecos
  using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros exclui" on public.enderecos
  using ((select public.pode('mudar_textos')));

alter policy "Quem gerencia cadastros cria" on public.modelos
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros altera" on public.modelos
  using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros exclui" on public.modelos
  using ((select public.pode('mudar_textos')));

alter policy "Quem trabalha com a agenda lê" on public.enderecos
  using (
    (select public.pode('ver_musica'))
    or (select public.pode('cadastrar_compromissos'))
    or (select public.pode('mudar_textos'))
  );

-- As permissões guardadas com o nome antigo saem junto.
delete from public.funcionalidades where codigo = 'gerenciar_cadastros';
update public.funcionalidades
  set nome = 'Alterar tags, endereços, etc', explicacao = 'Títulos e compromissos'
  where codigo = 'mudar_textos';
