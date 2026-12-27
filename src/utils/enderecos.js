/** Endereços do site. Nenhum link escreve o caminho à mão. */
export const ENDERECOS = {
  agenda: '/',
  compromisso: '/compromisso/:id',
  /** Cadastro por cima do calendário. Só a liderança abre. */
  novoNaAgenda: '/novo',
  entrar: '/entrar',
  sair: '/sair',
  privacidade: '/privacidade',
  conta: '/conta',
  musica: '/musica',
  detalheDaMusica: '/musica/compromisso/:id',
  repertorio: '/musica/repertorio/:id',
  lideranca: '/lideranca',
  novo: '/lideranca/novo',
  edicao: '/lideranca/compromisso/:id',
  acessos: '/lideranca/acessos',
  /** "qual" é tags, enderecos ou modelos. */
  cadastros: '/lideranca/cadastros/:qual',
  textos: '/lideranca/textos',
};

export function enderecoDoCadastro(qual) {
  return ENDERECOS.cadastros.replace(':qual', qual);
}

/** Onde a área da Liderança começa para cada pessoa. Sem nenhuma permissão dela, é null. */
export function entradaDaLideranca(permissoes) {
  const entradas = {
    cadastrar_compromissos: ENDERECOS.lideranca,
    gerenciar_acessos: ENDERECOS.acessos,
    gerenciar_cadastros: enderecoDoCadastro('tags'),
    mudar_textos: ENDERECOS.textos,
  };
  const primeira = Object.keys(entradas).find((permissao) => permissoes.includes(permissao));
  return primeira ? entradas[primeira] : null;
}

/** Endereço de um compromisso em uma das telas que abrem um só. */
export function enderecoDe(tela, id) {
  return ENDERECOS[tela].replace(':id', encodeURIComponent(id));
}

/** Cadastro que já abre com a data do dia tocado no calendário. */
export function enderecoDeNovoNoDia(data) {
  return `${ENDERECOS.novoNaAgenda}?dia=${data}`;
}

/** Cadastro que já abre com os dados de outro compromisso. */
export function enderecoDeCopia(id) {
  return `${ENDERECOS.novo}?copiar=${encodeURIComponent(id)}`;
}
