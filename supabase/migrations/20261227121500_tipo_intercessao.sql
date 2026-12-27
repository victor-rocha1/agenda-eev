-- Pedido do Victor em 27/12/2026: Intercessão é um tipo de compromisso e aparece para todos.
-- Fica sozinho no arquivo porque o Postgres só deixa usar um valor novo depois de gravado.

alter type public.tipo_de_compromisso add value 'intercessao' before 'missao';
