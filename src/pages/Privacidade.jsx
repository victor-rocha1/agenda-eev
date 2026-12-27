import Title from '../assets/components/Title/Title';
import { ButtonLink } from '../assets/components/Button/Button';
import Page, { CenterCard, TextBlock } from '../assets/components/Page/Page';
import Topo from '../assets/sections/Topo/Topo';
import { ENDERECOS } from '../utils/enderecos';

const PARTES = [
  {
    titulo: 'Quem só vê a agenda',
    texto: 'Não precisa de conta, e o sistema não guarda nenhum dado seu.',
  },
  {
    titulo: 'O que é salvo de quem entra',
    texto:
      'O nome e o e-mail da sua conta Google. A senha fica só no Google e nunca passa por aqui.\nO nome de quem serve também fica na escala de cada compromisso.',
  },
  {
    titulo: 'Para que serve',
    texto:
      'Para saber quem é da equipe de música ou da liderança, e para montar as escalas. Quem gerencia os acessos vê o seu nome e o seu e-mail. Nada é usado para outro fim.',
  },
  {
    titulo: 'Como apagar',
    texto:
      'Entre, toque no seu nome e escolha "Excluir minha conta". Seu nome e seu e-mail saem do sistema na hora. Seu nome continua nas escalas antigas.',
  },
];

export default function Privacidade() {
  return (
    <>
      <Topo>
        <Title leve="sua" forte="Privacidade">
          O que o sistema guarda e como apagar.
        </Title>
      </Topo>
      <Page>
        <CenterCard>
          {PARTES.map((parte) => (
            <TextBlock key={parte.titulo} {...parte} />
          ))}
          <ButtonLink variante="discreto" larguraTotal para={ENDERECOS.agenda}>
            Voltar para a agenda
          </ButtonLink>
        </CenterCard>
      </Page>
    </>
  );
}
