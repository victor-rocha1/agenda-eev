import type { Database } from '../banco/tipos';
import type { TipoDeCompromisso } from '../compromissos/compromisso';
import { encurtarLink, lerLink } from './link';

export type Modelo = Database['public']['Enums']['modelo_de_repertorio'];

/* O que vai e volta do banco. A ordem das listas é a ordem da tela e do texto copiado. */

export interface NomeNaEscala {
  /** Vazio para quem não tem conta. */
  usuario_id: string | null;
  nome: string;
}
export interface Musica {
  nome: string | null;
  link: string | null;
}
export interface Bloco<M extends Musica = Musica> {
  nome: string;
  /** Não faz parte do modelo escolhido. */
  extra: boolean;
  pulado: boolean;
  musicas: M[];
}
export interface DadosDaMusica {
  modelo: Modelo | null;
  link_cifra: string | null;
  escala: NomeNaEscala[];
  blocos: Bloco[];
}
export interface MusicaSalva extends DadosDaMusica {
  versao: number;
  salvo_por: string | null;
  salvo_em: string | null;
}

/* O que a pessoa edita. Cada item ganha um id, que só vale nesta tela. */

export type MusicaNaTela = Musica & { id: string };
export type BlocoNaTela = Bloco<MusicaNaTela> & { id: string };
export interface Rascunho {
  modelo: Modelo | null;
  /** Como a pessoa digitou. */
  link_cifra: string;
  escala: NomeNaEscala[];
  blocos: BlocoNaTela[];
}

export const MODELOS: Record<Modelo, { rotulo: string; blocos: readonly string[] }> = {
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
const simplificar = (texto: string) =>
  texto.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const criarBloco = (nome: string, extra: boolean): BlocoNaTela => ({
  id: novoId(),
  nome,
  extra,
  pulado: false,
  musicas: [],
});

/** Missa e Noite de Louvor já abrem com o modelo. Missão espera a pessoa escolher. */
export function abrir(tipo: TipoDeCompromisso, salva: DadosDaMusica | null): Rascunho {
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

export function paraSalvar({ modelo, link_cifra, escala, blocos }: Rascunho): DadosDaMusica {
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
export function saoIguais(a: Rascunho, b: Rascunho): boolean {
  const chave = (r: Rascunho) => JSON.stringify([paraSalvar(r), lerLink(r.link_cifra).erro]);
  return chave(a) === chave(b);
}

/* Escala */

/** Quem tem conta entra ligado a ela, mesmo que a pessoa digite o nome inteiro à mão. */
export function adicionarNome(
  escala: readonly NomeNaEscala[],
  digitado: string,
  musicos: readonly { id: string; nome: string }[],
): { escala: NomeNaEscala[] } | { erro: string } {
  const nome = digitado.trim().replace(/\s+/g, ' ');
  if (nome === '') return { erro: 'Digite um nome para adicionar.' };
  const igual = (outro: { nome: string }) => simplificar(outro.nome) === simplificar(nome);
  const conta = musicos.find(igual);
  if (escala.some((item) => igual(item) || (conta && item.usuario_id === conta.id))) {
    return { erro: `${conta?.nome ?? nome} já está na escala.` };
  }
  return { escala: [...escala, { usuario_id: conta?.id ?? null, nome: conta?.nome ?? nome }] };
}

/** Quem combina com o que a pessoa digitou e ainda não está na escala. */
export function sugerir<T extends { id: string; nome: string }>(
  musicos: readonly T[],
  escala: readonly NomeNaEscala[],
  digitado: string,
): T[] {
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

/* Blocos */

export const temMusicas = (blocos: readonly Bloco[]) =>
  blocos.some(({ musicas }) => musicas.length > 0);

/**
 * Troca as partes sem perder música: o bloco de mesmo nome fica no lugar dele no modelo novo, e os
 * outros preenchidos vão para o fim, como extras. Os blocos criados pela pessoa também ficam.
 */
export function trocarModelo(blocos: readonly BlocoNaTela[], modelo: Modelo): BlocoNaTela[] {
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

export function adicionarBloco(blocos: readonly BlocoNaTela[], nome: string): BlocoNaTela[] {
  const limpo = nome.trim();
  return limpo === '' ? [...blocos] : [...blocos, criarBloco(limpo, true)];
}

/** O bloco pulado guarda o lugar e as músicas para quando voltar. */
export function pular(blocos: readonly BlocoNaTela[], id: string, pulado: boolean): BlocoNaTela[] {
  return blocos.map((bloco) => (bloco.id === id ? { ...bloco, pulado } : bloco));
}

export type Sentido = 'subir' | 'descer';

/** Troca de lugar com o vizinho que aparece na tela. Na ponta, não faz nada. */
function mover<T extends { id: string }>(
  itens: readonly T[],
  id: string,
  sentido: Sentido,
  aparece: (item: T) => boolean = () => true,
): T[] {
  const novos = [...itens];
  const passo = sentido === 'subir' ? -1 : 1;
  const de = novos.findIndex((item) => item.id === id);
  let para = de + passo;
  while (novos[para] && !aparece(novos[para] as T)) para += passo;
  const [item, vizinho] = [novos[de], novos[para]];
  if (item && vizinho) [novos[de], novos[para]] = [vizinho, item];
  return novos;
}

export function moverBloco(blocos: readonly BlocoNaTela[], id: string, sentido: Sentido) {
  return mover(blocos, id, sentido, (bloco) => !bloco.pulado);
}

/* Músicas */

const mudarMusicas = (
  blocos: readonly BlocoNaTela[],
  idDoBloco: string,
  mudar: (musicas: MusicaNaTela[]) => MusicaNaTela[],
) =>
  blocos.map((bloco) =>
    bloco.id === idDoBloco ? { ...bloco, musicas: mudar(bloco.musicas) } : bloco,
  );

export function moverMusica(
  blocos: readonly BlocoNaTela[],
  idDoBloco: string,
  id: string,
  sentido: Sentido,
) {
  return mudarMusicas(blocos, idDoBloco, (musicas) => mover(musicas, id, sentido));
}

export interface ErrosDaMusica {
  nome?: string;
  link?: string;
}

/** Confere os dois campos da janela da música. */
export function lerMusicaDigitada(
  nome: string,
  digitado: string,
): { musica: Musica } | { erros: ErrosDaMusica } {
  const { link, erro } = lerLink(digitado);
  if (erro) return { erros: { link: erro } };
  const musica = { nome: nome.trim() || null, link };
  if (!musica.nome && !link) return { erros: { nome: 'Preencha o nome ou o link para salvar.' } };
  return { musica };
}

/** Sem id, entra no fim do bloco. Com id, substitui. */
export function guardarMusica(
  blocos: readonly BlocoNaTela[],
  idDoBloco: string,
  musica: Musica,
  id?: string,
) {
  return mudarMusicas(blocos, idDoBloco, (musicas) =>
    id
      ? musicas.map((atual) => (atual.id === id ? { ...musica, id } : atual))
      : [...musicas, { ...musica, id: novoId() }],
  );
}

export function removerMusica(blocos: readonly BlocoNaTela[], idDoBloco: string, id: string) {
  return mudarMusicas(blocos, idDoBloco, (musicas) => musicas.filter((musica) => musica.id !== id));
}

/** O que identifica a música em um texto curto. */
export function chamarMusica({ nome, link }: Musica): string {
  return nome ?? encurtarLink(link ?? '');
}
