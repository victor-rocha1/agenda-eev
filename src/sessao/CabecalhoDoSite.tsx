import { useLocation } from 'react-router';
import { Cabecalho } from '../componentes/Cabecalho';
import { ENDERECOS } from '../enderecos';
import { podeAbrir } from './papel';
import { useSessao } from './sessao';

/** Cabeçalho com o menu que o papel da pessoa permite. */
export function CabecalhoDoSite() {
  const { pessoa } = useSessao();
  const { pathname } = useLocation();
  if (!pessoa) {
    return <Cabecalho {...(pathname !== ENDERECOS.entrar && { hrefDeEntrar: ENDERECOS.entrar })} />;
  }

  const areas = [
    { rotulo: 'Agenda', href: ENDERECOS.agenda, aberta: true },
    { rotulo: 'Música', href: ENDERECOS.musica, aberta: podeAbrir('musica', pessoa) },
    { rotulo: 'Admin', href: ENDERECOS.admin, aberta: podeAbrir('admin', pessoa) },
  ];
  // O começo do endereço diz a área. O que não é de nenhuma outra é da agenda.
  const daArea =
    areas.find(({ href }) => href !== ENDERECOS.agenda && pathname.startsWith(href))?.href ??
    ENDERECOS.agenda;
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
