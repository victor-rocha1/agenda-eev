/** Endereços do site. Nenhum link escreve o caminho à mão. */
export const ENDERECOS = {
  agenda: '/',
  compromisso: '/compromisso/:id',
  entrar: '/entrar',
  conferencia: '/conferencia',
} as const;

export function enderecoDoCompromisso(id: string): string {
  return ENDERECOS.compromisso.replace(':id', encodeURIComponent(id));
}
