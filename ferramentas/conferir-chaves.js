function papelDoJwt(chave) {
  const [, corpo] = chave.split('.');
  if (!corpo) return undefined;
  try {
    const dados = JSON.parse(Buffer.from(corpo, 'base64url').toString('utf8'));
    return typeof dados === 'object' && dados !== null && 'role' in dados ? dados.role : undefined;
  } catch {
    return undefined;
  }
}

const OBRIGATORIAS = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'];

/** Sem o endereço e a chave pública o site não tem de onde ler, então nem começa. */
export function conferirObrigatorias(variaveis) {
  const faltam = OBRIGATORIAS.filter((nome) => !variaveis[nome]);
  if (faltam.length > 0) {
    throw new Error(
      `Falta preencher ${faltam.join(' e ')}. No computador fica no .env, e na Vercel em Environment Variables.`,
    );
  }
}

/** Para a montagem se uma chave de serviço do Supabase estiver em uma variável do navegador. */
export function conferirChaves(variaveis) {
  for (const [nome, valor] of Object.entries(variaveis)) {
    if (valor.startsWith('sb_secret_') || papelDoJwt(valor) === 'service_role') {
      throw new Error(
        `${nome} tem uma chave secreta do Supabase e iria para o navegador. Use a chave pública (sb_publishable_).`,
      );
    }
  }
}
