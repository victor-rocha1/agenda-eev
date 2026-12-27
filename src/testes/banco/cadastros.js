import { lerBanco, mudarBanco } from './bancoLocal';
import { simplificar } from '../../utils/texto';

/* Tags, endereços, modelos e textos, que a liderança muda pelo site. */

/** As três listas. No Supabase, a de endereços só chega para quem trabalha com a agenda. */
export async function lerCadastros() {
  const { tags, enderecos, modelos } = lerBanco();
  return { tags, enderecos, modelos };
}

/** Responde 'nome-repetido', sem mudar nada, quando já existe outra com o mesmo nome. */
export async function salvarTag(tag) {
  return mudarBanco((banco) => {
    const antes = banco.tags.find(({ codigo }) => codigo === tag.codigo);
    // A tag deixou de decidir quem vê: os compromissos que já existem continuam como estavam.
    if (antes?.quem_ve && !tag.quem_ve) {
      for (const compromisso of banco.compromissos) {
        if (compromisso.tipo === tag.codigo) compromisso.quem_ve = antes.quem_ve;
      }
    }
    return guardar(banco.tags, 'codigo', { arquivada: false, ...tag });
  });
}

/** Responde 'excluida', ou 'arquivada' quando algum compromisso usa a tag. */
export async function excluirTag(codigo) {
  return mudarBanco((banco) => {
    if (banco.compromissos.some(({ tipo }) => tipo === codigo)) {
      banco.tags.find((tag) => tag.codigo === codigo).arquivada = true;
      return 'arquivada';
    }
    banco.tags = banco.tags.filter((tag) => tag.codigo !== codigo);
    return 'excluida';
  });
}

/** Os compromissos marcados no lugar acompanham a mudança de nome. */
export async function salvarEndereco(endereco) {
  return mudarBanco((banco) => {
    const antes = banco.enderecos.find(({ id }) => id === endereco.id);
    const resposta = guardar(banco.enderecos, 'id', endereco);
    if (antes && resposta === 'salvo') {
      for (const compromisso of banco.compromissos) {
        if (compromisso.local === antes.nome) compromisso.local = endereco.nome;
      }
    }
    return resposta;
  });
}

export async function excluirEndereco(id) {
  mudarBanco((banco) => {
    banco.enderecos = banco.enderecos.filter((endereco) => endereco.id !== id);
  });
}

export async function salvarModelo(modelo) {
  return mudarBanco(({ modelos }) => guardar(modelos, 'codigo', modelo));
}

/** Os repertórios já montados com ele continuam iguais. */
export async function excluirModelo(codigo) {
  mudarBanco((banco) => {
    banco.modelos = banco.modelos.filter((modelo) => modelo.codigo !== codigo);
    for (const item of [...banco.tags, ...Object.values(banco.musica)]) {
      if (item.modelo === codigo) item.modelo = null;
    }
  });
}

/** Todo mundo lê, até o visitante. */
export async function lerTextos() {
  return lerBanco().textos;
}

export async function salvarTextos(textos) {
  mudarBanco((banco) => {
    banco.textos = { ...banco.textos, ...textos };
  });
}

/** Troca o item que já existe, ou põe o novo no fim. */
function guardar(lista, chave, item) {
  const posicao = lista.findIndex((outro) => outro[chave] === item[chave]);
  const repetido = lista.some(
    (outro, lugar) => lugar !== posicao && simplificar(outro.nome) === simplificar(item.nome),
  );
  if (repetido) return 'nome-repetido';
  if (posicao === -1) lista.push({ ...item, [chave]: crypto.randomUUID() });
  else lista[posicao] = item;
  return 'salvo';
}
