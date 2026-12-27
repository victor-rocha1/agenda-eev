import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation } from 'react-router';
import Icon from '../../components/Icon/Icon';
import { pode, useSessao } from '../../../data/sessao';
import { entradaDaLideranca, ENDERECOS } from '../../../utils/enderecos';
import { aplicarTema, comTransicaoDeTema, temaAtual } from '../../../utils/tema';

/** Cabeçalho com o menu que as permissões da pessoa deixam. */
export default function NavBar() {
  const { pessoa, situacao } = useSessao();
  const { pathname } = useLocation();
  if (!pessoa) {
    // Enquanto confere, não oferece entrar a quem já pode ter entrado.
    const oferece = situacao !== 'carregando' && pathname !== ENDERECOS.entrar;
    return <Cabecalho {...(oferece && { hrefDeEntrar: ENDERECOS.entrar })} />;
  }

  const entrada = entradaDaLideranca(pessoa.permissoes);
  const areas = [
    { rotulo: 'Agenda', href: ENDERECOS.agenda, aberta: true },
    { rotulo: 'Música', href: ENDERECOS.musica, aberta: pode(pessoa, 'ver_musica') },
    { rotulo: 'Liderança', href: entrada, comeco: ENDERECOS.lideranca, aberta: entrada !== null },
  ];
  // O começo do endereço diz a área. O que não é de nenhuma outra é da agenda.
  const daArea =
    areas.find(
      ({ href, comeco = href }) => href !== ENDERECOS.agenda && pathname.startsWith(comeco),
    )?.href ?? ENDERECOS.agenda;
  const atual = pathname === ENDERECOS.conta ? undefined : daArea;
  const menu = areas
    .filter(({ aberta }) => aberta)
    .map(({ rotulo, href }) => ({ rotulo, href, ativo: href === atual }));
  return (
    <Cabecalho
      conta={{ nome: pessoa.nome, href: ENDERECOS.conta, menu, hrefDeSair: ENDERECOS.sair }}
    />
  );
}

const BOTAO =
  'toque transition-colors duration-200 hover:border-topo-texto flex h-8 shrink-0 items-center rounded-controle border border-topo-borda px-2.5 tipo-rotulo text-topo-texto lg:h-9 lg:px-3.5';

function Cabecalho({ conta, hrefDeEntrar }) {
  return (
    <header className="flex flex-wrap items-center gap-x-2 px-5 pt-4 lg:min-h-28 lg:gap-x-4 lg:px-20 lg:pt-6">
      <div
        role="img"
        aria-label="Ministério Em Espírito e em Verdade"
        className="mr-auto h-[46.3px] w-20 shrink-0 bg-(image:--imagem-logo) bg-size-[100%_100%] lg:h-[71.8px] lg:w-31"
      />
      {conta && (
        <nav
          aria-label="Principal"
          className="order-last flex w-full justify-end gap-5 lg:order-none lg:mr-8 lg:w-auto lg:gap-7"
        >
          {conta.menu.map(({ rotulo, href, ativo }) => (
            <Link
              key={href}
              to={href}
              aria-current={ativo ? 'page' : undefined}
              className="toque transition-colors duration-200 flex h-10 items-center border-b-3 border-transparent px-1 pt-[3px] tipo-rotulo text-topo-apoio hover:text-topo-texto aria-[current]:border-topo-realce aria-[current]:pt-0 aria-[current]:text-topo-texto lg:h-12"
            >
              {rotulo}
            </Link>
          ))}
        </nav>
      )}
      <div className={`flex min-w-0 items-center gap-2 ${conta ? 'lg:gap-3' : 'lg:gap-4'}`}>
        {conta && (
          <Link
            to={conta.href}
            aria-label={`${conta.nome}, minha conta`}
            className="toque flex h-8 min-w-0 items-center tipo-rotulo text-topo-texto underline-offset-4 hover:underline"
          >
            <span className="max-w-24 truncate lg:max-w-48">{conta.nome}</span>
          </Link>
        )}
        <AlternadorDeTema />
        {conta ? (
          <Link to={conta.hrefDeSair} className={BOTAO}>
            Sair
          </Link>
        ) : (
          hrefDeEntrar && (
            <Link to={hrefDeEntrar} className={BOTAO}>
              Entrar
            </Link>
          )
        )}
      </div>
    </header>
  );
}

const LADO =
  'transition duration-200 flex size-7 items-center justify-center rounded-controle lg:size-8';

function AlternadorDeTema() {
  const [tema, setTema] = useState(temaAtual);

  const trocar = () => {
    const novo = tema === 'escuro' ? 'claro' : 'escuro';
    comTransicaoDeTema(() => {
      aplicarTema(novo);
      flushSync(() => setTema(novo));
    });
  };

  return (
    <button
      type="button"
      onClick={trocar}
      aria-label={tema === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      className="toque flex shrink-0 rounded-grupo border border-topo-borda p-0.5"
    >
      <span className={`${LADO} bg-tema-lua-fundo text-tema-lua-icone`}>
        <Icon nome="lua" className="size-3.5 lg:size-4" />
      </span>
      <span className={`${LADO} bg-tema-sol-fundo text-tema-sol-icone`}>
        <Icon nome="sol" className="size-3.5 lg:size-4" />
      </span>
    </button>
  );
}
