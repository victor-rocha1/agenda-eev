-- Pedido do Victor em 27/12/2026: os membros veem também os compromissos internos.
-- Fica sozinho no arquivo porque o Postgres só deixa usar um valor novo depois de gravado.

alter type public.quem_pode_ver add value if not exists 'membros' after 'todos';
