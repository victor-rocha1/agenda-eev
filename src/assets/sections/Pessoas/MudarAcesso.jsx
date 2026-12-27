import { useState } from 'react';
import Button from '../../components/Button/Button';
import { CheckboxGroup } from '../../components/Choice/Choice';
import { ErrorText } from '../../components/Message/Message';
import Modal from '../../components/Modal/Modal';
import { mudarPapeis } from '../../../data/acessos';
import { useAcao } from '../../../utils/hooks';

export default function MudarAcesso({ pessoa, papeis, aoSalvar, aoFechar }) {
  const [marcados, setMarcados] = useState(pessoa.papeis);
  const outros = papeis.filter(({ codigo }) => codigo !== 'membro');
  const [recusa, setRecusa] = useState();
  const envio = useAcao('Não foi possível salvar. Confira a internet e tente de novo.');

  const salvar = () =>
    envio.executar(async () => {
      if ((await mudarPapeis(pessoa.id, marcados)) === 'unico-lider') {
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
      <CheckboxGroup
        rotulo="Acesso"
        explicacao="Todo mundo que entra é Membro. Marque o que esta pessoa também é."
        opcoes={outros.map(({ codigo, nome, explicacao }) => ({
          valor: codigo,
          rotulo: nome,
          explicacao,
        }))}
        valores={marcados}
        erro={recusa}
        aoMudar={(novos) => {
          setMarcados(novos);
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
