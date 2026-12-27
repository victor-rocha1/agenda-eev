import { LinkBotao } from '../componentes/Botao';
import { BlocoDeTexto } from '../componentes/Detalhes';
import { CartaoCentral, CorpoDaPagina } from '../componentes/Pagina';
import { TopoDaPagina } from '../componentes/Topo';
import { ENDERECOS } from '../enderecos';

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
      'Para saber quem é da equipe de música ou da administração, e para montar as escalas. Nada é usado para outro fim.',
  },
  {
    titulo: 'Como apagar',
    texto:
      'Entre, toque no seu nome e escolha "Excluir minha conta". Seu nome e seu e-mail saem do sistema na hora. Seu nome continua nas escalas antigas.',
  },
] as const;

export function PaginaDePrivacidade() {
  return (
    <>
      <TopoDaPagina titulo="Privacidade">O que o sistema guarda e como apagar.</TopoDaPagina>
      <CorpoDaPagina>
        <CartaoCentral>
          {PARTES.map((parte) => (
            <BlocoDeTexto key={parte.titulo} {...parte} />
          ))}
          <LinkBotao variante="discreto" larguraTotal para={ENDERECOS.agenda}>
            Voltar para a agenda
          </LinkBotao>
        </CartaoCentral>
      </CorpoDaPagina>
    </>
  );
}
