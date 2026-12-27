import { Navigate } from 'react-router';
import { useControladorDaAdministracao } from '../administracao/controladores/useControladorDaAdministracao';
import { JanelaDeCadastro } from '../administracao/janelas/JanelaDeCadastro';
import { JanelaDeEdicao } from '../administracao/janelas/JanelaDeEdicao';
import { SecaoDeAcoes } from '../administracao/secoes/SecaoDeAcoes';
import { SecaoDeFiltros } from '../administracao/secoes/SecaoDeFiltros';
import { SecaoDosCompromissos } from '../administracao/secoes/SecaoDosCompromissos';
import { Conteudo } from '../componentes/Conteudo';
import { MensagemRapida } from '../componentes/MensagemRapida';
import { CorpoDaPagina } from '../componentes/Pagina';
import { TopoDaPagina } from '../componentes/Topo';
import { JanelaDoResumo } from '../compromissos/janelas/JanelaDoResumo';
import { ENDERECOS } from '../enderecos';

export function PaginaDaAdministracao() {
  const admin = useControladorDaAdministracao();
  const { leitura, cadastro, emEdicao, resumo } = admin;
  if (admin.edicaoNaoEncontrada) return <Navigate to={ENDERECOS.admin} replace />;

  return (
    <>
      <TopoDaPagina titulo="Administração">Cadastre e organize todos os compromissos.</TopoDaPagina>

      <CorpoDaPagina>
        <SecaoDeAcoes aoAbrirResumo={resumo.abrir} desligadas={leitura.situacao !== 'pronta'} />
        <SecaoDeFiltros filtros={admin.filtros} aoMudar={admin.mudarFiltros} />
        <Conteudo leitura={leitura} oQue="os compromissos" aoTentarDeNovo={admin.tentarDeNovo}>
          {() => <SecaoDosCompromissos futuros={admin.futuros} anteriores={admin.anteriores} />}
        </Conteudo>
      </CorpoDaPagina>

      {cadastro && (
        <JanelaDeCadastro
          key={cadastro.chave}
          inicial={cadastro.inicial}
          aoSalvar={admin.aoSalvar}
          aoFechar={admin.fecharJanela}
        />
      )}
      {emEdicao && (
        <JanelaDeEdicao
          key={emEdicao.id}
          compromisso={emEdicao}
          aoSalvar={admin.aoSalvar}
          aoFechar={admin.fecharJanela}
        />
      )}
      {resumo.aberto && leitura.dados && (
        <JanelaDoResumo
          compromissos={leitura.dados.publicos}
          agora={admin.agora}
          aoFechar={resumo.fechar}
        />
      )}
      <MensagemRapida {...admin.mensagem} />
    </>
  );
}
