import { useEffect, useRef, useState } from 'react';
import { useToast } from '../../components/Message/Message';
import { lerMusica, salvarMusica } from '../../../data/musica';
import { useAcao, useMudancasNaoSalvas } from '../../../utils/hooks';
import {
  abrirRepertorio,
  adicionarNome,
  lerLink,
  paraSalvar,
  saoIguais,
  temMusicas,
  trocarModelo,
} from '../../../utils/repertorio';

/** Escala, link e repertório em edição, com o salvamento de tudo de uma vez. */
export default function useRepertorio({ compromisso, salva, modelos, musicos }) {
  const [versao, setVersao] = useState(salva?.versao ?? 0);
  const [salvo, setSalvo] = useState(() => abrirRepertorio(compromisso.tag, salva, modelos));
  const [rascunho, setRascunho] = useState(salvo);
  const [erros, setErros] = useState({});
  const [janela, setJanela] = useState(null);
  const [conflito, setConflito] = useState(null);
  const { mensagem, avisar } = useToast();
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');
  const leitura = useAcao(
    'Não foi possível abrir a outra versão. Confira a internet e tente de novo.',
  );
  const mudou = !saoIguais(rascunho, salvo);
  const mudancas = useMudancasNaoSalvas(mudou);

  // O botão de salvar fica longe dos campos no celular. Leva a pessoa ao que falta corrigir, depois
  // que a janela aberta fechar.
  const area = useRef(null);
  const levarAoErro = useRef(false);
  useEffect(() => {
    if (!levarAoErro.current || janela || conflito || mudancas.perguntando) return;
    levarAoErro.current = false;
    area.current?.querySelector('[aria-invalid="true"]')?.focus();
  });

  /** Com o modelo apagado, o que já foi montado continua valendo. */
  const montado = Boolean(rascunho.modelo) || rascunho.blocos.length > 0;

  const mudar = (novo) => setRascunho((atual) => ({ ...atual, ...novo }));

  const usarModelo = (modelo) => {
    mudar({ modelo: modelo.codigo, blocos: trocarModelo(rascunho.blocos, modelo) });
    setErros((atuais) => ({ ...atuais, modelo: undefined }));
    setJanela(null);
  };

  /** Devolve se salvou. "porCimaDe" é a versão que a pessoa aceitou substituir. */
  const salvar = async (porCimaDe = versao) => {
    const { erro } = lerLink(rascunho.link_cifra);
    const esqueceuONome = adicionarNome(rascunho.escala, rascunho.nome_digitado, musicos).escala;
    const encontrados = {
      ...(!montado && { modelo: 'Escolha um modelo para salvar.' }),
      ...(erro && { link_cifra: erro }),
      ...(esqueceuONome && { escala: 'Toque em Adicionar ou apague o nome.' }),
    };
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setConflito(null);
      levarAoErro.current = true;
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
      const aberto = abrirRepertorio(compromisso.tag, atual.salva, modelos);
      setVersao(atual.salva?.versao ?? 0);
      setSalvo(aberto);
      setRascunho(aberto);
      setErros({});
      setConflito(null);
    });
  };

  return {
    area,
    modelos,
    rascunho,
    montado,
    erros,
    mudou,
    mudancas,
    mensagem,
    avisar,
    janela,
    abrirJanela: setJanela,
    fecharJanela: () => setJanela(null),
    mudarEscala: (novo) => {
      mudar(novo);
      setErros((atuais) => ({ ...atuais, escala: undefined }));
    },
    mudarBlocos: (blocos) => mudar({ blocos }),
    mudarCifra: (link_cifra) => {
      mudar({ link_cifra });
      setErros((atuais) => ({ ...atuais, link_cifra: undefined }));
    },
    /** Só pergunta quando há música preenchida. */
    escolherModelo: (codigo) => {
      if (codigo === rascunho.modelo) return;
      const modelo = modelos.find((outro) => outro.codigo === codigo);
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
