import { useState } from 'react';
import { useMensagem } from '../../componentes/MensagemRapida';
import { useAcao } from '../../componentes/useAcao';
import type { Pessoa } from '../../sessao/papel';
import { useSessao } from '../../sessao/sessao';

/** Nome, mensagem e janelas da Minha conta. */
export function useControladorDaConta(pessoa: Pessoa) {
  const { mudarNome, excluirConta } = useSessao();
  const [nome, setNome] = useState(pessoa.nome);
  const [erroNoNome, setErroNoNome] = useState<string>();
  const [janela, setJanela] = useState<'excluir' | 'unico-admin' | null>(null);
  const { mensagem, avisar } = useMensagem();
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');
  const exclusao = useAcao('Não foi possível excluir. Confira a internet e tente de novo.');

  return {
    nome,
    mudarNome: (novo: string) => {
      setNome(novo);
      setErroNoNome(undefined);
    },
    erroNoNome,
    salvar: async () => {
      const limpo = nome.trim();
      if (limpo === '') return setErroNoNome('Preencha o seu nome.');
      if (!(await envio.executar(() => mudarNome(limpo)))) return;
      setNome(limpo);
      avisar('Nome salvo.');
    },
    salvando: envio.executando,
    erroAoSalvar: envio.erro,
    mensagem,
    janela,
    abrirExclusao: () => setJanela('excluir'),
    fecharJanela: () => setJanela(null),
    /** Quando dá certo a pessoa vira visitante, e o endereço da conta leva para a agenda. */
    excluir: () =>
      exclusao.executar(async () => {
        if ((await excluirConta()) === 'unico-admin') setJanela('unico-admin');
      }),
    excluindo: exclusao.executando,
    erroAoExcluir: exclusao.erro,
  };
}
