import { Link, Navigate, useSearchParams } from 'react-router';
import { LinkBotao } from '../componentes/Botao';
import { BotaoGoogle } from '../componentes/BotaoGoogle';
import { CartaoCentral, CorpoDaPagina } from '../componentes/Pagina';
import { TopoDaPagina } from '../componentes/Topo';
import { useAcao } from '../componentes/useAcao';
import { ENDERECOS } from '../enderecos';
import { useSessao } from '../sessao/sessao';

export function PaginaDeEntrada() {
  const { pessoa, entrar } = useSessao();
  const [busca] = useSearchParams();
  const entrada = useAcao('Não foi possível entrar. Confira a internet e tente de novo.');
  if (pessoa) return <Navigate to={ENDERECOS.agenda} replace />;

  // O Google devolve a pessoa para cá com o motivo no endereço.
  const motivo = busca.get('error');
  const recado =
    entrada.erro ??
    (motivo === 'access_denied'
      ? 'Você cancelou a entrada com o Google. Para entrar, é só tentar de novo.'
      : motivo && 'O Google não concluiu a entrada. Tente de novo.');

  return (
    <>
      <TopoDaPagina titulo="Entrar">
        A agenda é aberta para todos. Entre só se você é da equipe.
      </TopoDaPagina>
      <CorpoDaPagina>
        <CartaoCentral>
          {recado && (
            <p role="alert" className="tipo-apoio text-estado-erro">
              {recado}
            </p>
          )}
          <BotaoGoogle
            carregando={entrada.executando}
            onClick={() => void entrada.executar(entrar)}
          />
          <p className="tipo-apoio text-texto-secundario">
            Salvamos só o nome e o e-mail da sua conta Google. Nenhuma senha fica guardada aqui.{' '}
            <Link to={ENDERECOS.privacidade} className="underline underline-offset-2">
              Privacidade
            </Link>
          </p>
          <LinkBotao variante="discreto" larguraTotal para={ENDERECOS.agenda}>
            Voltar para a agenda
          </LinkBotao>
        </CartaoCentral>
      </CorpoDaPagina>
    </>
  );
}
