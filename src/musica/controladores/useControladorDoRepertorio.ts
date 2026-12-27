import { useState } from 'react';
import { useMensagem } from '../../componentes/MensagemRapida';
import { useAcao } from '../../componentes/useAcao';
import { useMudancasNaoSalvas } from '../../componentes/useMudancasNaoSalvas';
import { lerMusica, salvarMusica, type Conflito, type MusicaDoCompromisso } from '../dados/fonte';
import { lerLink } from '../link';
import {
  abrir,
  paraSalvar,
  saoIguais,
  temMusicas,
  trocarModelo,
  type BlocoNaTela,
  type Modelo,
  type MusicaNaTela,
  type NomeNaEscala,
  type Rascunho,
} from '../repertorio';

/** Janelas da tela. Só uma fica aberta por vez. */
export type JanelaAberta =
  | { qual: 'musica'; bloco: BlocoNaTela; musica: MusicaNaTela | null }
  | { qual: 'bloco' }
  | { qual: 'ordem' }
  | { qual: 'modelo'; modelo: Modelo }
  | { qual: 'salvar-antes' }
  | { qual: 'copia' };

interface Erros {
  modelo?: string | undefined;
  link_cifra?: string | undefined;
}

/** Escala, link e repertório em edição, com o salvamento de tudo de uma vez. */
export function useControladorDoRepertorio({ compromisso, salva }: MusicaDoCompromisso) {
  const [versao, setVersao] = useState(salva?.versao ?? 0);
  const [salvo, setSalvo] = useState(() => abrir(compromisso.tipo, salva));
  const [rascunho, setRascunho] = useState(salvo);
  const [erros, setErros] = useState<Erros>({});
  const [janela, setJanela] = useState<JanelaAberta | null>(null);
  const [conflito, setConflito] = useState<Conflito | null>(null);
  const { mensagem, avisar } = useMensagem();
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');
  const leitura = useAcao(
    'Não foi possível abrir a outra versão. Confira a internet e tente de novo.',
  );
  const mudou = !saoIguais(rascunho, salvo);
  const mudancas = useMudancasNaoSalvas(mudou);

  const mudar = (novo: Partial<Rascunho>) => setRascunho((atual) => ({ ...atual, ...novo }));

  const usarModelo = (modelo: Modelo) => {
    mudar({ modelo, blocos: trocarModelo(rascunho.blocos, modelo) });
    setErros((atuais) => ({ ...atuais, modelo: undefined }));
    setJanela(null);
  };

  /** Devolve se salvou. "porCimaDe" é a versão que a pessoa aceitou substituir. */
  const salvar = async (porCimaDe = versao): Promise<boolean> => {
    const { erro } = lerLink(rascunho.link_cifra);
    const encontrados: Erros = {
      ...(!rascunho.modelo && { modelo: 'Escolha Missa ou Noite de Louvor para salvar.' }),
      ...(erro && { link_cifra: erro }),
    };
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setConflito(null);
      return false;
    }
    let salvou = false;
    await envio.executar(async () => {
      const resposta = await salvarMusica(compromisso.id, porCimaDe, paraSalvar(rascunho));
      if (!resposta.salvo) {
        setConflito(resposta);
        return;
      }
      // Se a pessoa mexeu em algo durante a espera, isso continua como mudança não salva.
      setSalvo(rascunho);
      setVersao(resposta.versao);
      setConflito(null);
      avisar('Escala e repertório salvos.');
      salvou = true;
    });
    return salvou;
  };

  /** Troca o que está na tela pelo que a outra pessoa salvou. */
  const verOutraVersao = async () => {
    await leitura.executar(async () => {
      const atual = await lerMusica(compromisso.id);
      if (!atual) throw new Error('O compromisso não existe mais.');
      const aberto = abrir(compromisso.tipo, atual.salva);
      setVersao(atual.salva?.versao ?? 0);
      setSalvo(aberto);
      setRascunho(aberto);
      setErros({});
      setConflito(null);
    });
  };

  return {
    rascunho,
    erros,
    mudou,
    mudancas,
    mensagem,
    avisar,
    janela,
    abrirJanela: setJanela,
    fecharJanela: () => setJanela(null),
    mudarEscala: (escala: NomeNaEscala[]) => mudar({ escala }),
    mudarBlocos: (blocos: BlocoNaTela[]) => mudar({ blocos }),
    mudarCifra: (link_cifra: string) => {
      mudar({ link_cifra });
      setErros((atuais) => ({ ...atuais, link_cifra: undefined }));
    },
    /** Só pergunta quando há música preenchida. */
    escolherModelo: (modelo: Modelo) => {
      if (modelo === rascunho.modelo) return;
      if (temMusicas(rascunho.blocos)) setJanela({ qual: 'modelo', modelo });
      else usarModelo(modelo);
    },
    usarModelo,
    /** O texto copiado é sempre o que está salvo. */
    copiar: () => setJanela({ qual: mudou ? 'salvar-antes' : 'copia' }),
    salvarECopiar: async () => {
      const deuCerto = await salvar();
      setJanela(deuCerto ? { qual: 'copia' } : null);
    },
    salvar,
    salvando: envio.executando,
    erroAoSalvar: envio.erro,
    conflito: conflito && {
      ...conflito,
      abrindo: leitura.executando,
      erro: leitura.erro ?? envio.erro,
      verOutraVersao,
      usarMinhaVersao: () => salvar(conflito.versao),
      fechar: () => setConflito(null),
    },
  };
}

export type ControladorDoRepertorio = ReturnType<typeof useControladorDoRepertorio>;
