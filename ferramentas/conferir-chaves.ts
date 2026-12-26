function papelDoJwt(chave: string): unknown {
  const [, corpo] = chave.split('.');
  if (!corpo) return undefined;
  try {
    const dados: unknown = JSON.parse(Buffer.from(corpo, 'base64url').toString('utf8'));
    return typeof dados === 'object' && dados !== null && 'role' in dados ? dados.role : undefined;
  } catch {
    return undefined;
  }
}

/** Para a montagem se uma chave de serviço do Supabase estiver em uma variável do navegador. */
export function conferirChaves(variaveis: Record<string, string>): void {
  for (const [nome, valor] of Object.entries(variaveis)) {
    if (valor.startsWith('sb_secret_') || papelDoJwt(valor) === 'service_role') {
      throw new Error(
        `${nome} tem uma chave secreta do Supabase e iria para o navegador. Use a chave pública (sb_publishable_).`,
      );
    }
  }
}
