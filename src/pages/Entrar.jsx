import { Link, Navigate, useSearchParams } from 'react-router';
import Title from '../assets/components/Title/Title';
import { ErrorText } from '../assets/components/Message/Message';
import { atributosDeAcao, ButtonLink } from '../assets/components/Button/Button';
import { Spinner } from '../assets/components/Icon/Icon';
import Page, { CenterCard } from '../assets/components/Page/Page';
import Topo from '../assets/sections/Topo/Topo';
import { useSessao } from '../data/sessao';
import { ENDERECOS } from '../utils/enderecos';
import { useAcao } from '../utils/hooks';

export default function Entrar() {
  const { pessoa, situacao, entrar } = useSessao();
  const [busca] = useSearchParams();
  const entrada = useAcao('Não foi possível entrar. Confira a internet e tente de novo.');
  if (pessoa) return <Navigate to={ENDERECOS.agenda} replace />;

  const conferindo = situacao === 'carregando';
  const recado = entrada.erro ?? (conferindo ? null : recadoDaVolta(busca, situacao));

  return (
    <>
      <Topo>
        <Title leve="entrar na" forte="Agenda">
          A agenda é aberta para todos. Entre só se você é da equipe.
        </Title>
      </Topo>
      <Page>
        <CenterCard>
          {recado && <ErrorText>{recado}</ErrorText>}
          <BotaoGoogle
            carregando={entrada.executando || conferindo}
            onClick={() => entrada.executar(entrar)}
          />
          <p className="tipo-apoio text-texto-secundario">
            Salvamos só o nome e o e-mail da sua conta Google. Nenhuma senha fica guardada aqui.{' '}
            <Link to={ENDERECOS.privacidade} className="underline underline-offset-2">
              Privacidade
            </Link>
          </p>
          <ButtonLink variante="discreto" larguraTotal para={ENDERECOS.agenda}>
            Voltar para a agenda
          </ButtonLink>
        </CenterCard>
      </Page>
    </>
  );
}

/** O Google devolve a pessoa para cá com um código para entrar, ou com o motivo de não ter dado certo. */
function recadoDaVolta(busca, situacao) {
  if (situacao === 'erro') {
    return 'Não foi possível conferir o seu acesso. Confira a internet e tente de novo.';
  }
  if (busca.get('error') === 'access_denied') {
    return 'Você cancelou a entrada com o Google. Para entrar, é só tentar de novo.';
  }
  const naoConcluiu = busca.has('error') || busca.has('code');
  return naoConcluiu ? 'O Google não concluiu a entrada. Tente de novo.' : null;
}

/** As cores são da marca do Google e não mudam com o tema. */
export function BotaoGoogle({ carregando = false, ...atributos }) {
  return (
    <button
      {...atributosDeAcao({ ...atributos, carregando })}
      className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-controle border border-[#747775] bg-[#fff] text-[15px]/5 font-semibold text-[#1f1f1f] disabled:cursor-not-allowed disabled:opacity-60 aria-busy:cursor-progress"
    >
      {carregando ? <Spinner className="size-5" /> : <MarcaDoGoogle />}
      Entrar com Google
    </button>
  );
}

function MarcaDoGoogle() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 shrink-0">
      <path
        fill="#EA4335"
        d="M10 3.95833C11.475 3.95833 12.7958 4.46667 13.8375 5.45833L16.6917 2.60417C14.9583 0.991667 12.6958 0 10 0C6.09167 0 2.7125 2.24167 1.06667 5.50833L4.39167 8.0875C5.17917 5.71667 7.39167 3.95833 10 3.95833Z"
      />
      <path
        fill="#4285F4"
        d="M19.575 10.2292C19.575 9.57499 19.5125 8.94166 19.4167 8.33333H10V12.0917H15.3917C15.15 13.325 14.45 14.375 13.4 15.0833L16.6208 17.5833C18.5 15.8417 19.575 13.2667 19.575 10.2292Z"
      />
      <path
        fill="#FBBC05"
        d="M4.3875 11.9125C4.1875 11.3083 4.07083 10.6667 4.07083 10C4.07083 9.33333 4.18333 8.69166 4.3875 8.0875L1.0625 5.50833C0.383333 6.85833 0 8.38333 0 10C0 11.6167 0.383333 13.1417 1.06667 14.4917L4.3875 11.9125Z"
      />
      <path
        fill="#34A853"
        d="M10 20C12.7 20 14.9708 19.1125 16.6208 17.5792L13.4 15.0792C12.5042 15.6833 11.35 16.0375 10 16.0375C7.39167 16.0375 5.17917 14.2792 4.3875 11.9083L1.0625 14.4875C2.7125 17.7583 6.09167 20 10 20Z"
      />
    </svg>
  );
}
