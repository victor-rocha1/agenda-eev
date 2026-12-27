import { useNavigate } from 'react-router';
import { ButtonLink } from '../../components/Button/Button';
import { Options } from '../../components/Choice/Choice';
import AbasDaLideranca from '../AbasDaLideranca/AbasDaLideranca';
import { usePode } from '../../../data/sessao';
import { enderecoDoCadastro, ENDERECOS } from '../../../utils/enderecos';

const CADASTROS = [
  { valor: enderecoDoCadastro('tags'), rotulo: 'Tags' },
  { valor: enderecoDoCadastro('enderecos'), rotulo: 'Endereços' },
  { valor: enderecoDoCadastro('modelos'), rotulo: 'Modelos' },
];
const TEXTOS = { valor: ENDERECOS.textos, rotulo: 'Textos' };

/** Volta para o calendário e troca de cadastro. "children" é o botão da página. */
export default function AbasDosCadastros({ atual, children }) {
  const navegar = useNavigate();
  const cadastra = usePode('cadastrar_compromissos');
  const cuidaDosCadastros = usePode('gerenciar_cadastros');
  const mudaTextos = usePode('mudar_textos');
  const abas = [...(cuidaDosCadastros ? CADASTROS : []), ...(mudaTextos ? [TEXTOS] : [])];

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
        {abas.length > 1 && (
          <Options
            rotulo="Cadastros"
            opcoes={abas}
            valor={atual}
            aoMudar={(endereco) => endereco !== atual && navegar(endereco)}
          />
        )}
        {children}
      </div>
    </>
  );
}
