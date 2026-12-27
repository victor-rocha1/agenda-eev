/** Endereços do site. Nenhum link escreve o caminho à mão. */
export const ENDERECOS = {
  agenda: '/',
  compromisso: '/compromisso/:id',
  /** Cadastro por cima do calendário. Só o admin abre. */
  novoNaAgenda: '/novo',
  entrar: '/entrar',
  sair: '/sair',
  privacidade: '/privacidade',
  conta: '/conta',
  musica: '/musica',
  detalheDaMusica: '/musica/compromisso/:id',
  repertorio: '/musica/repertorio/:id',
  admin: '/admin',
  novo: '/admin/novo',
  edicao: '/admin/compromisso/:id',
  conferencia: '/conferencia',
} as const;

type ComId = 'compromisso' | 'detalheDaMusica' | 'repertorio' | 'edicao';

/** Endereço de um compromisso em uma das telas que abrem um só. */
export function enderecoDe(tela: ComId, id: string): string {
  return ENDERECOS[tela].replace(':id', encodeURIComponent(id));
}

/** Cadastro que já abre com a data do dia tocado no calendário. */
export function enderecoDeNovoNoDia(data: string): string {
  return `${ENDERECOS.novoNaAgenda}?dia=${data}`;
}

/** Cadastro que já abre com os dados de outro compromisso. */
export function enderecoDeCopia(id: string): string {
  return `${ENDERECOS.novo}?copiar=${encodeURIComponent(id)}`;
}
