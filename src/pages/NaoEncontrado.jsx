import Title from '../assets/components/Title/Title';
import { ButtonLink } from '../assets/components/Button/Button';
import Page, { CenterCard } from '../assets/components/Page/Page';
import Topo from '../assets/sections/Topo/Topo';
import { ENDERECOS } from '../utils/enderecos';

export default function NaoEncontrado() {
  return (
    <>
      <Topo>
        <Title leve="compromisso" forte="não encontrado" tamanho="menor">
          Ele pode ter sido excluído, ou o link está incompleto.
        </Title>
      </Topo>
      <Page>
        <CenterCard>
          <ButtonLink para={ENDERECOS.agenda} icone="calendario" larguraTotal>
            Ver a agenda
          </ButtonLink>
        </CenterCard>
      </Page>
    </>
  );
}
