import { createClient } from '@supabase/supabase-js';

const { VITE_SUPABASE_URL: endereco, VITE_SUPABASE_PUBLISHABLE_KEY: chave } = import.meta.env;

export const supabase = createClient(endereco, chave, { auth: { flowType: 'pkce' } });

/** O Supabase devolve o erro em vez de avisar. Aqui ele interrompe, como qualquer outro. */
export async function pedir(consulta) {
  const { data, error } = await consulta;
  if (error) throw error;
  return data;
}

/** Faz o pedido e responde "sim", ou "nao" quando o banco recusa por um motivo esperado. */
export async function pedirOu(consulta, { sim, nao, quando }) {
  const { error } = await consulta;
  if (error && !quando(error)) throw error;
  return error ? nao : sim;
}

export const ehNomeRepetido = ({ code }) => code === '23505';
export const ehUltimoLider = ({ hint }) => hint === 'ultimo_admin';
