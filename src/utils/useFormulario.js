import { useState } from 'react';
import { useAcao, useMudancasNaoSalvas } from './hooks';

/**
 * Campos de qualquer cadastro, com os erros e a proteção contra perder mudanças. "validar" devolve um
 * erro por campo, e "salvar" pode devolver também, quando é o banco que recusa.
 */
export default function useFormulario({ inicial, validar, salvar }) {
  const [salvo, setSalvo] = useState(inicial);
  const [rascunho, setRascunho] = useState(inicial);
  const [erros, setErros] = useState({});
  const [tentativas, setTentativas] = useState(0);
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');
  const mudou = JSON.stringify(rascunho) !== JSON.stringify(salvo);
  const mudancas = useMudancasNaoSalvas(mudou);

  const mudar = (novo) => {
    setRascunho((atual) => ({ ...atual, ...novo }));
    // O erro some assim que a pessoa mexe no campo.
    const mexidos = Object.keys(novo);
    setErros((atuais) =>
      Object.fromEntries(Object.entries(atuais).filter(([campo]) => !mexidos.includes(campo))),
    );
  };

  /** Devolve se há algum erro para mostrar. */
  const mostrarErros = (encontrados) => {
    setErros(encontrados);
    setTentativas((numero) => numero + 1);
    return Object.keys(encontrados).length > 0;
  };

  /** Devolve se salvou. Com erro nos campos, nada vai ao banco. */
  const enviar = async () => {
    if (mostrarErros(validar(rascunho))) return false;
    let recusados;
    const chegou = await envio.executar(async () => {
      recusados = await salvar(rascunho);
    });
    if (!chegou || (recusados && mostrarErros(recusados))) return false;
    mudancas.liberar();
    setSalvo(rascunho);
    return true;
  };

  return {
    rascunho,
    mudar,
    mudou,
    erros,
    enviar,
    tentativas,
    salvando: envio.executando,
    erroAoSalvar: envio.erro,
    mudancas,
  };
}
