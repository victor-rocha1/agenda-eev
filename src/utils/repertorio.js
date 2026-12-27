/*
 * A ordem das listas é a ordem da tela e do texto copiado. Enquanto a pessoa edita, cada item tem um
 * id, que só vale nesta tela e não vai para o banco.
 */

export const MODELOS = {
  missa: {
    rotulo: 'Missa',
    blocos: [
      'Acendimento da Vela',
      'Entrada',
      'Ato Penitencial',
      'Hino de Louvor',
      'Ofertório',
      'Santo',
      'Cordeiro',
      'Antífona de comunhão',
      'Comunhão',
      'Final',
    ],
  },
  noite_louvor: { rotulo: 'Noite de Louvor', blocos: ['Marianas', 'Animadas', 'Oração'] },
};

let ultimoId = 0;
const novoId = () => `item-${++ultimoId}`;

/** Compara nomes sem ligar para maiúsculas, acentos e espaços a mais. */
export const simplificar = (texto) =>
  texto.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const criarBloco = (nome, extra) => ({
  id: novoId(),
  nome,
  extra,
  pulado: false,
  musicas: [],
});

/** Missa e Noite de Louvor já abrem com o modelo. Missão espera a pessoa escolher. */
export function abrirRepertorio(tipo, salva) {
  if (!salva) {
    const modelo = tipo === 'missa' || tipo === 'noite_louvor' ? tipo : null;
    const blocos = modelo ? trocarModelo([], modelo) : [];
    return { modelo, link_cifra: '', escala: [], blocos };
  }
  return {
    modelo: salva.modelo,
    link_cifra: encurtarLink(salva.link_cifra ?? ''),
    escala: salva.escala,
    blocos: salva.blocos.map((bloco) => ({
      ...bloco,
      id: novoId(),
      musicas: bloco.musicas.map((musica) => ({ ...musica, id: novoId() })),
    })),
  };
}

export function paraSalvar({ modelo, link_cifra, escala, blocos }) {
  return {
    modelo,
    link_cifra: lerLink(link_cifra).link,
    escala: escala.map(({ usuario_id, nome }) => ({ usuario_id, nome })),
    blocos: blocos.map(({ nome, extra, pulado, musicas }) => ({
      nome,
      extra,
      pulado,
      musicas: musicas.map(({ nome: titulo, link }) => ({ nome: titulo, link })),
    })),
  };
}

/** Compara o conteúdo e também um link ainda errado, que "paraSalvar" descarta. */
export function saoIguais(a, b) {
  const chave = (r) => JSON.stringify([paraSalvar(r), lerLink(r.link_cifra).erro]);
  return chave(a) === chave(b);
}

/* Escala */

/** Quem tem conta entra ligado a ela, mesmo que a pessoa digite o nome inteiro à mão. */
export function adicionarNome(escala, digitado, musicos) {
  const nome = digitado.trim().replace(/\s+/g, ' ');
  if (nome === '') return { erro: 'Digite um nome para adicionar.' };
  const igual = (outro) => simplificar(outro.nome) === simplificar(nome);
  const conta = musicos.find(igual);
  if (escala.some((item) => igual(item) || (conta && item.usuario_id === conta.id))) {
    return { erro: `${conta?.nome ?? nome} já está na escala.` };
  }
  return { escala: [...escala, { usuario_id: conta?.id ?? null, nome: conta?.nome ?? nome }] };
}

/** Quem combina com o que a pessoa digitou e ainda não está na escala. */
export function sugerir(musicos, escala, digitado) {
  const busca = simplificar(digitado);
  if (busca === '') return [];
  return musicos.filter(
    ({ id, nome }) =>
      simplificar(nome).includes(busca) &&
      !escala.some(
        (item) => item.usuario_id === id || simplificar(item.nome) === simplificar(nome),
      ),
  );
}

/* Quem não tem conta é achado pelo nome. Quem criou a conta depois é a mesma pessoa. */
const valorNaEscala = ({ usuario_id, nome }, musicos) =>
  usuario_id ??
  musicos.find((musico) => simplificar(musico.nome) === simplificar(nome))?.id ??
  simplificar(nome);

export function estaNaEscala(escala, valor, musicos) {
  return escala.some((item) => valorNaEscala(item, musicos) === valor);
}

/** Uma opção para cada músico e para cada nome que só aparece nas escalas, em ordem alfabética. */
export function quemEstaNasEscalas(escalas, musicos) {
  const nomes = new Map(musicos.map(({ id, nome }) => [id, nome]));
  for (const item of escalas.flat()) {
    const valor = valorNaEscala(item, musicos);
    if (!nomes.has(valor)) nomes.set(valor, item.nome);
  }
  return [...nomes]
    .map(([valor, nome]) => ({ valor, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/* Blocos */

export const temMusicas = (blocos) => blocos.some(({ musicas }) => musicas.length > 0);

/**
 * Troca as partes sem perder música: o bloco de mesmo nome fica no lugar dele no modelo novo, e os
 * outros preenchidos vão para o fim, como extras. Os blocos criados pela pessoa também ficam.
 */
export function trocarModelo(blocos, modelo) {
  const sobras = [...blocos];
  const doModelo = MODELOS[modelo].blocos.map((nome) => {
    const posicao = sobras.findIndex((bloco) => simplificar(bloco.nome) === simplificar(nome));
    const [existente] = posicao === -1 ? [] : sobras.splice(posicao, 1);
    return existente ? { ...existente, nome, extra: false } : criarBloco(nome, false);
  });
  const extras = sobras
    .filter((bloco) => bloco.extra || bloco.musicas.length > 0)
    .map((bloco) => ({ ...bloco, extra: true }));
  return [...doModelo, ...extras];
}

export function adicionarBloco(blocos, nome) {
  const limpo = nome.trim();
  return limpo === '' ? [...blocos] : [...blocos, criarBloco(limpo, true)];
}

/** O bloco pulado guarda o lugar e as músicas para quando voltar. */
export function pular(blocos, id, pulado) {
  return blocos.map((bloco) => (bloco.id === id ? { ...bloco, pulado } : bloco));
}

/** Troca de lugar com o vizinho que aparece na tela. Na ponta, não faz nada. */
function mover(itens, id, sentido, aparece = () => true) {
  const novos = [...itens];
  const passo = sentido === 'subir' ? -1 : 1;
  const de = novos.findIndex((item) => item.id === id);
  let para = de + passo;
  while (novos[para] && !aparece(novos[para])) para += passo;
  const [item, vizinho] = [novos[de], novos[para]];
  if (item && vizinho) [novos[de], novos[para]] = [vizinho, item];
  return novos;
}

export function moverBloco(blocos, id, sentido) {
  return mover(blocos, id, sentido, (bloco) => !bloco.pulado);
}

/* Músicas */

const mudarMusicas = (blocos, idDoBloco, mudar) =>
  blocos.map((bloco) =>
    bloco.id === idDoBloco ? { ...bloco, musicas: mudar(bloco.musicas) } : bloco,
  );

export function moverMusica(blocos, idDoBloco, id, sentido) {
  return mudarMusicas(blocos, idDoBloco, (musicas) => mover(musicas, id, sentido));
}

/** Confere os dois campos da janela da música. */
export function lerMusicaDigitada(nome, digitado) {
  const { link, erro } = lerLink(digitado);
  if (erro) return { erros: { link: erro } };
  const musica = { nome: nome.trim() || null, link };
  if (!musica.nome && !link) return { erros: { nome: 'Preencha o nome ou o link para salvar.' } };
  return { musica };
}

/** Sem id, entra no fim do bloco. Com id, substitui. */
export function guardarMusica(blocos, idDoBloco, musica, id) {
  return mudarMusicas(blocos, idDoBloco, (musicas) =>
    id
      ? musicas.map((atual) => (atual.id === id ? { ...musica, id } : atual))
      : [...musicas, { ...musica, id: novoId() }],
  );
}

export function removerMusica(blocos, idDoBloco, id) {
  return mudarMusicas(blocos, idDoBloco, (musicas) => musicas.filter((musica) => musica.id !== id));
}

/** O que identifica a música em um texto curto. */
export function chamarMusica({ nome, link }) {
  return nome ?? encurtarLink(link ?? '');
}

/** Lê o que a pessoa digitou. Quem cola "youtu.be/abc" não precisa escrever o começo. */
export function lerLink(digitado) {
  const texto = digitado.trim();
  if (texto === '') return { link: null };
  const link = /^[a-z][a-z\d+.-]*:/i.test(texto) ? texto : `https://${texto}`;
  if (ehValido(link)) return { link };
  return { link: null, erro: 'Este link não é válido. Confira e cole de novo.' };
}

/** Aceita qualquer site. Recusa o que não abre em uma aba, como "javascript:". */
function ehValido(link) {
  if (/\s/.test(link) || !URL.canParse(link)) return false;
  const { protocol, hostname } = new URL(link);
  return (protocol === 'https:' || protocol === 'http:') && /[^.]\.[^.]/.test(hostname);
}

/** O link como aparece na tela, sem o começo que é igual em todos. */
export function encurtarLink(link) {
  return link.replace(/^https:\/\//i, '');
}
