import { useNavigate } from 'react-router';
import { ButtonLink } from '../../components/Button/Button';
import { Options } from '../../components/Choice/Choice';
import AbasDaLideranca from '../AbasDaLideranca/AbasDaLideranca';
import { usePode } from '../../../data/sessao';
import { enderecoDoCadastro, ENDERECOS } from '../../../utils/enderecos';

const ABAS = [
  { valor: enderecoDoCadastro('tags'), rotulo: 'Tags' },
  { valor: enderecoDoCadastro('enderecos'), rotulo: 'Endereços' },
  { valor: enderecoDoCadastro('modelos'), rotulo: 'Modelos' },
  { valor: ENDERECOS.textos, rotulo: 'Textos' },
];

/** Volta para o calendário e troca de cadastro. "children" é o botão da página. */
export default function AbasDosCadastros({ atual, children }) {
  const navegar = useNavigate();
  const cadastra = usePode('cadastrar_compromissos');

  return (
    <>
      {cadastra ? (
        <div className="-ml-3 lg:-ml-3.5">
          <ButtonLink
            variante="discreto"
            tamanho="compacto"
            icone="esquerda"
            para={ENDERECOS.lideranca}
          >
            Voltar para o calendário
          </ButtonLink>
        </div>
      ) : (
        <AbasDaLideranca atual={enderecoDoCadastro('tags')} />
      )}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Options
          rotulo="Cadastros"
          opcoes={ABAS}
          valor={atual}
          aoMudar={(endereco) => endereco !== atual && navegar(endereco)}
        />
        {children}
      </div>
    </>
  );
}
