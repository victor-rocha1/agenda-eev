import { useState } from 'react';
import Button from '../../components/Button/Button';
import { RadioGroup } from '../../components/Choice/Choice';
import { ErrorText } from '../../components/Message/Message';
import Modal from '../../components/Modal/Modal';
import { mudarPapel } from '../../../data/acessos';
import { codigoDoPapel } from '../../../utils/acessos';
import { useAcao } from '../../../utils/hooks';

export default function MudarAcesso({ pessoa, papeis, aoSalvar, aoFechar }) {
  const [papel, setPapel] = useState(codigoDoPapel(pessoa.papel));
  const [recusa, setRecusa] = useState();
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');

  const salvar = () =>
    envio.executar(async () => {
      if ((await mudarPapel(pessoa.id, papel)) === 'unico-lider') {
        setRecusa('A agenda precisa de pelo menos uma pessoa na Liderança.');
        return;
      }
      aoFechar();
      aoSalvar('Acesso salvo.');
    });

  return (
    <Modal titulo="Mudar acesso" aoFechar={aoFechar}>
      <p className="break-words text-texto-secundario">
        {pessoa.nome}, {pessoa.email}
      </p>
      <RadioGroup
        rotulo="Acesso"
        opcoes={papeis.map(({ codigo, nome, explicacao }) => ({
          valor: codigo,
          rotulo: nome,
          explicacao,
        }))}
        valor={papel}
        erro={recusa}
        aoMudar={(novo) => {
          setPapel(novo);
          setRecusa(undefined);
        }}
      />
      {envio.erro && <ErrorText>{envio.erro}</ErrorText>}
      <div className="flex flex-col gap-2.5">
        <Button larguraTotal carregando={envio.executando} onClick={() => salvar()}>
          Salvar acesso
        </Button>
        <Button variante="secundario" larguraTotal onClick={aoFechar}>
          Cancelar
        </Button>
      </div>
    </Modal>
  );
}
