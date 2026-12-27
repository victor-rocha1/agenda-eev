-- Pedido do Victor em 27/12/2026: o calendário de 2027 tem retiros, encontros e festas.
-- Fica sozinho no arquivo porque o Postgres só deixa usar um valor novo depois de gravado.

alter type public.tipo_de_compromisso add value 'evento' before 'missao';
