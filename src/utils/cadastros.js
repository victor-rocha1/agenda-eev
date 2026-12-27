import { simplificar } from './texto';

/* Regras dos cadastros da liderança: tags, endereços e modelos. */

/** Os textos do começo, iguais aos do banco. O topo usa enquanto os do banco não chegam. */
export const TEXTOS = {
  agenda_leve: 'agenda',
  agenda_forte: 'Espírito em Verdade',
  whatsapp_titulo: 'Agenda do Ministério',
};

const semNome = ({ nome }) => (nome.trim() ? {} : { nome: 'Preencha o nome.' });

export const NOVA_TAG = {
  nome: '',
  cor: 'azul',
  quem_ve: 'todos',
  tem_repertorio: false,
  modelo: null,
};
export const validarTag = semNome;

/** Sem repertório, não sobra um modelo escondido na tag. */
export function tagParaSalvar(tag) {
  return { ...tag, nome: tag.nome.trim(), modelo: tag.tem_repertorio ? tag.modelo : null };
}

/** As que dá para escolher. A arquivada só aparece no compromisso que já tem ela. */
export function tagsParaEscolher(tags, atual) {
  return tags.filter(({ codigo, arquivada }) => !arquivada || codigo === atual);
}

/** As que servem para filtrar uma lista: em uso no cadastro ou em algum compromisso dela. */
export function tagsParaFiltrar(tags, compromissos) {
  return tags.filter(
    ({ codigo, arquivada }) => !arquivada || compromissos.some(({ tipo }) => tipo === codigo),
  );
}

export const NOVO_ENDERECO = { nome: '', endereco: '' };
export const validarEndereco = semNome;

export function enderecoParaSalvar(lugar) {
  return { ...lugar, nome: lugar.nome.trim(), endereco: lugar.endereco.trim() || null };
}

/** Lugares que combinam com o que a pessoa digitou. Some quando o nome já está inteiro. */
export function sugerirLugares(lugares, digitado) {
  const busca = simplificar(digitado);
  if (busca === '' || lugares.some(({ nome }) => nome === digitado)) return [];
  return lugares.filter(({ nome, endereco }) =>
    simplificar(`${nome} ${endereco ?? ''}`).includes(busca),
  );
}

/** Busca o lugar no mapa. Quem abre escolhe o caminho por lá. */
export function linkDoMapa(local, endereco) {
  const busca = encodeURIComponent(`${local}, ${endereco}`);
  return `https://www.google.com/maps/search/?api=1&query=${busca}`;
}

export const NOVO_MODELO = { nome: '', blocos: [] };

/** "parte" é o que a pessoa digitou e ainda não adicionou. */
export const modeloParaEditar = (modelo) => ({ ...modelo, parte: '' });

export function validarModelo(modelo) {
  const vazio = modelo.blocos.length === 0 && { blocos: 'Adicione pelo menos uma parte.' };
  // A repetida não faz falta, então não segura o salvamento.
  const esquecida = adicionarParte(modelo.blocos, modelo.parte).blocos && {
    parte: 'Toque em Adicionar ou apague a parte.',
  };
  return { ...semNome(modelo), ...(esquecida || vazio) };
}

export function modeloParaSalvar({ codigo, nome, blocos }) {
  return { codigo, nome: nome.trim(), blocos };
}

export function adicionarParte(blocos, digitado) {
  const nome = digitado.trim().replace(/\s+/g, ' ');
  if (nome === '') return { erro: 'Digite o nome da parte.' };
  if (blocos.some((bloco) => simplificar(bloco) === simplificar(nome))) {
    return { erro: `${nome} já está no modelo.` };
  }
  return { blocos: [...blocos, nome] };
}

/** "passo" é -1 para subir e 1 para descer. */
export function moverParte(blocos, posicao, passo) {
  const novos = [...blocos];
  [novos[posicao], novos[posicao + passo]] = [novos[posicao + passo], novos[posicao]];
  return novos;
}

export function validarTextos(textos) {
  return Object.fromEntries(
    Object.entries(textos)
      .filter(([, valor]) => !valor.trim())
      .map(([codigo]) => [codigo, 'Preencha este texto.']),
  );
}
