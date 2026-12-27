import { useState } from 'react';
import { useAcao } from '../../componentes/useAcao';
import { useMudancasNaoSalvas } from '../../componentes/useMudancasNaoSalvas';
import type { DadosDoCompromisso, TipoDeCompromisso } from '../../compromissos/compromisso';
import { useAgora } from '../../datas/useAgora';
import { avisos, paraSalvar, validar, type Erros, type Rascunho } from '../rascunho';

interface Opcoes {
  inicial: Rascunho;
  /** Tipo que está no banco, quando é edição. */
  tipoSalvo?: TipoDeCompromisso;
  salvar: (dados: DadosDoCompromisso) => Promise<void>;
}

/** Campos do cadastro, erros, avisos e proteção contra perder mudanças. */
export function useControladorDoFormulario({ inicial, tipoSalvo, salvar }: Opcoes) {
  const [salvo, setSalvo] = useState(inicial);
  const [rascunho, setRascunho] = useState(inicial);
  const [erros, setErros] = useState<Erros>({});
  const [tentativas, setTentativas] = useState(0);
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');
  const mudancas = useMudancasNaoSalvas(JSON.stringify(rascunho) !== JSON.stringify(salvo));

  const mudar = (novo: Partial<Rascunho>) => {
    setRascunho((atual) => ({ ...atual, ...novo }));
    // O erro some assim que a pessoa mexe no campo.
    const mexidos = Object.keys(novo);
    setErros((atuais) =>
      Object.fromEntries(Object.entries(atuais).filter(([campo]) => !mexidos.includes(campo))),
    );
  };

  /** Devolve se salvou. Com erro nos campos, nada vai ao banco. */
  const enviar = async (): Promise<boolean> => {
    const encontrados = validar(rascunho);
    setErros(encontrados);
    setTentativas((numero) => numero + 1);
    if (Object.keys(encontrados).length > 0) return false;
    const deuCerto = await envio.executar(() => salvar(paraSalvar(rascunho)));
    if (deuCerto) {
      mudancas.liberar();
      setSalvo(rascunho);
    }
    return deuCerto;
  };

  return {
    rascunho,
    mudar,
    erros,
    avisos: avisos(rascunho, tipoSalvo ?? null, useAgora()),
    enviar,
    tentativas,
    salvando: envio.executando,
    erroAoSalvar: envio.erro,
    mudancas,
  };
}

export type ControladorDoFormulario = ReturnType<typeof useControladorDoFormulario>;
