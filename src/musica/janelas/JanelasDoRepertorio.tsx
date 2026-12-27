import { JanelaDeSaida } from '../../componentes/JanelaDeSaida';
import type { Compromisso } from '../../compromissos/compromisso';
import { textoDaMusica } from '../../whatsapp/textos';
import type { ControladorDoRepertorio } from '../controladores/useControladorDoRepertorio';
import { adicionarBloco, guardarMusica, paraSalvar, removerMusica } from '../repertorio';
import { JanelaDaCopia, JanelaDeSalvarAntes } from './JanelaDaCopia';
import { JanelaDaMusica } from './JanelaDaMusica';
import { JanelaDaTroca } from './JanelaDaTroca';
import { JanelaDeReordenar } from './JanelaDeReordenar';
import { JanelaDoConflito } from './JanelaDoConflito';
import { JanelaDoNovoBloco } from './JanelaDoNovoBloco';

interface Props {
  compromisso: Compromisso;
  controlador: ControladorDoRepertorio;
}

export function JanelasDoRepertorio({ compromisso, controlador }: Props) {
  return (
    <>
      <JanelaEscolhida compromisso={compromisso} controlador={controlador} />
      <JanelaDeSaida
        oQueMudou="Você mudou a escala ou o repertório."
        mudancas={controlador.mudancas}
        salvando={controlador.salvando}
        aoSalvar={controlador.salvar}
      />
      {controlador.conflito && (
        <JanelaDoConflito conflito={controlador.conflito} salvando={controlador.salvando} />
      )}
    </>
  );
}

function JanelaEscolhida({ compromisso, controlador }: Props) {
  const { janela, rascunho, mudarBlocos, fecharJanela } = controlador;
  const { blocos } = rascunho;
  const concluir = (novos: typeof blocos) => {
    mudarBlocos(novos);
    fecharJanela();
  };

  switch (janela?.qual) {
    case 'musica': {
      const { bloco, musica } = janela;
      return (
        <JanelaDaMusica
          nomeDoBloco={bloco.nome}
          musica={musica}
          aoSalvar={(nova) => concluir(guardarMusica(blocos, bloco.id, nova, musica?.id))}
          aoRemover={() => concluir(removerMusica(blocos, bloco.id, musica?.id ?? ''))}
          aoFechar={fecharJanela}
        />
      );
    }
    case 'bloco':
      return (
        <JanelaDoNovoBloco
          aoAdicionar={(nome) => concluir(adicionarBloco(blocos, nome))}
          aoFechar={fecharJanela}
        />
      );
    case 'ordem':
      return <JanelaDeReordenar blocos={blocos} aoMudar={mudarBlocos} aoFechar={fecharJanela} />;
    case 'modelo':
      return (
        <JanelaDaTroca
          modelo={janela.modelo}
          aoTrocar={() => controlador.usarModelo(janela.modelo)}
          aoFechar={fecharJanela}
        />
      );
    case 'salvar-antes':
      return (
        <JanelaDeSalvarAntes
          salvando={controlador.salvando}
          aoSalvar={() => void controlador.salvarECopiar()}
          aoFechar={fecharJanela}
        />
      );
    case 'copia': {
      const { escala, blocos: salvos, link_cifra } = paraSalvar(rascunho);
      const texto = textoDaMusica(compromisso, {
        escala: escala.map(({ nome }) => nome),
        blocos: salvos,
        linkDaCifra: link_cifra,
      });
      return <JanelaDaCopia texto={texto} aoFechar={fecharJanela} />;
    }
    case undefined:
      return null;
  }
}
