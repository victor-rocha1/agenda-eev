import { ehNomeRepetido, pedir, pedirOu, supabase } from './cliente';

/* Tags, endereços, modelos e textos, que a liderança muda pelo site. */

export async function lerCadastros() {
  const [tags, enderecos, modelos] = await Promise.all([
    pedir(supabase.from('tags').select().order('ordem')),
    pedir(supabase.from('enderecos').select().order('nome')),
    pedir(supabase.from('modelos').select().order('nome')),
  ]);
  return { tags, enderecos, modelos };
}

/** Os três que salvam respondem 'nome-repetido', sem mudar nada, quando já existe outro igual. */
export const salvarTag = (tag) => salvar('tags', 'codigo', tag);
export const salvarEndereco = (endereco) => salvar('enderecos', 'id', endereco);
export const salvarModelo = (modelo) => salvar('modelos', 'codigo', modelo);

/** Responde 'excluida', ou 'arquivada' quando algum compromisso usa a tag e o banco recusa apagar. */
export async function excluirTag(codigo) {
  const emUso = ({ code }) => code === '23503';
  const resposta = await pedirOu(excluir('tags', 'codigo', codigo), {
    sim: 'excluida',
    nao: 'arquivada',
    quando: emUso,
  });
  if (resposta === 'arquivada') await salvarTag({ codigo, arquivada: true });
  return resposta;
}

export async function excluirEndereco(id) {
  await pedir(excluir('enderecos', 'id', id));
}

export async function excluirModelo(codigo) {
  await pedir(excluir('modelos', 'codigo', codigo));
}

/** Todo mundo lê, até o visitante. */
export async function lerTextos() {
  const linhas = await pedir(supabase.from('textos').select());
  return Object.fromEntries(linhas.map(({ codigo, valor }) => [codigo, valor]));
}

export async function salvarTextos(textos) {
  await Promise.all(
    Object.entries(textos).map(([codigo, valor]) =>
      pedir(supabase.from('textos').update({ valor }).eq('codigo', codigo).select().single()),
    ),
  );
}

/** Cria quando ainda não tem código. Pedir a linha de volta acusa quem não tem a permissão. */
function salvar(tabela, chave, { [chave]: codigo, ...dados }) {
  const consulta = codigo
    ? supabase.from(tabela).update(dados).eq(chave, codigo)
    : supabase.from(tabela).insert(dados);
  return pedirOu(consulta.select(chave).single(), {
    sim: 'salvo',
    nao: 'nome-repetido',
    quando: ehNomeRepetido,
  });
}

const excluir = (tabela, chave, codigo) =>
  supabase.from(tabela).delete().eq(chave, codigo).select(chave).single();
