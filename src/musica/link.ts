/** Lê o que a pessoa digitou. Quem cola "youtu.be/abc" não precisa escrever o começo. */
export function lerLink(digitado: string): { link: string | null; erro?: string } {
  const texto = digitado.trim();
  if (texto === '') return { link: null };
  const link = /^[a-z][a-z\d+.-]*:/i.test(texto) ? texto : `https://${texto}`;
  if (ehValido(link)) return { link };
  return { link: null, erro: 'Este link não é válido. Confira e cole de novo.' };
}

/** Aceita qualquer site. Recusa o que não abre em uma aba, como "javascript:". */
function ehValido(link: string): boolean {
  if (/\s/.test(link) || !URL.canParse(link)) return false;
  const { protocol, hostname } = new URL(link);
  return (protocol === 'https:' || protocol === 'http:') && /[^.]\.[^.]/.test(hostname);
}

/** O link como aparece na tela, sem o começo que é igual em todos. */
export function encurtarLink(link: string): string {
  return link.replace(/^https:\/\//i, '');
}
