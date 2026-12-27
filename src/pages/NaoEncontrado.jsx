import Title from '../assets/components/Title/Title';
import { ButtonLink } from '../assets/components/Button/Button';
import Page, { CenterCard } from '../assets/components/Page/Page';
import Topo from '../assets/sections/Topo/Topo';
import { usePode, useSessao } from '../data/sessao';
import { ENDERECOS } from '../utils/enderecos';

export default function NaoEncontrado() {
  const { pessoa } = useSessao();
  const veInternos = usePode('ver_internos');
  const motivo = veInternos ? 'o link está incompleto' : 'é só para os membros';
  return (
    <>
      <Topo>
        <Title leve="compromisso" forte="não encontrado" tamanho="menor">
          Ele pode ter sido excluído, ou {motivo}.
          {!pessoa && ' Se você é um deles, entre com o Google.'}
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
