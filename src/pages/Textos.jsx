import Button from '../assets/components/Button/Button';
import Field from '../assets/components/Field/Field';
import { ErrorText, Toast, useToast } from '../assets/components/Message/Message';
import { UnsavedModal } from '../assets/components/Modal/Modal';
import Page from '../assets/components/Page/Page';
import Title from '../assets/components/Title/Title';
import AbasDosCadastros from '../assets/sections/AbasDosCadastros/AbasDosCadastros';
import { Carregamento } from '../assets/sections/ListaDeCompromissos/ListaDeCompromissos';
import Topo from '../assets/sections/Topo/Topo';
import { lerTextos, salvarTextos } from '../data/cadastros';
import { validarTextos } from '../utils/cadastros';
import { ENDERECOS } from '../utils/enderecos';
import { useLeitura } from '../utils/hooks';
import useFormulario from '../utils/useFormulario';

const CAMPOS = [
  { codigo: 'agenda_leve', rotulo: 'Título da agenda, parte em itálico' },
  { codigo: 'agenda_forte', rotulo: 'Título da agenda, parte em negrito' },
  { codigo: 'whatsapp_titulo', rotulo: 'Título do resumo para WhatsApp' },
];

/** Títulos que a liderança muda sem mexer no código. */
export default function Textos() {
  const { leitura, tentarDeNovo } = useLeitura(lerTextos);
  return (
    <>
      <Topo>
        <Title leve="equipe de" forte="Liderança">
          Os títulos que aparecem na agenda.
        </Title>
      </Topo>
      <Page>
        <AbasDosCadastros atual={ENDERECOS.textos} />
        <Carregamento leitura={leitura} oQue="os textos" aoTentarDeNovo={tentarDeNovo}>
          {(textos) => <Formulario textos={textos} />}
        </Carregamento>
      </Page>
    </>
  );
}

function Formulario({ textos }) {
  const { mensagem, avisar } = useToast();
  const controlador = useFormulario({
    inicial: textos,
    validar: validarTextos,
    salvar: async (rascunho) => {
      await salvarTextos(rascunho);
      avisar('Textos salvos.');
    },
  });
  const { rascunho, erros, mudar } = controlador;
  const enviar = (evento) => {
    evento.preventDefault();
    controlador.enviar();
  };
  return (
    <>
      <form
        noValidate
        onSubmit={enviar}
        className="animate-entrar flex flex-col gap-4 lg:max-w-155 lg:gap-5"
      >
        {CAMPOS.map(({ codigo, rotulo }) => (
          <Field
            key={codigo}
            rotulo={rotulo}
            maxLength={60}
            value={rascunho[codigo]}
            erro={erros[codigo]}
            onChange={(evento) => mudar({ [codigo]: evento.target.value })}
          />
        ))}
        {controlador.erroAoSalvar && <ErrorText>{controlador.erroAoSalvar}</ErrorText>}
        <Button
          type="submit"
          larguraTotal
          disabled={!controlador.mudou}
          carregando={controlador.salvando}
        >
          Salvar textos
        </Button>
      </form>
      <UnsavedModal
        oQueMudou="Você mudou os textos do site."
        mudancas={controlador.mudancas}
        salvando={controlador.salvando}
        aoSalvar={controlador.enviar}
      />
      <Toast {...mensagem} />
    </>
  );
}
