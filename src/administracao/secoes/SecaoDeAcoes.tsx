import { Botao } from '../../componentes/Botao';
import { useAbrirJanela } from '../../componentes/LinkDeJanela';
import { ENDERECOS } from '../../enderecos';

interface Props {
  aoAbrirResumo: () => void;
  desligadas: boolean;
}

export function SecaoDeAcoes({ aoAbrirResumo, desligadas }: Props) {
  const abrirJanela = useAbrirJanela();
  return (
    <div className="flex flex-col gap-2.5 lg:flex-row-reverse lg:gap-3">
      <Botao icone="mais" disabled={desligadas} onClick={() => abrirJanela(ENDERECOS.novo)}>
        Novo compromisso
      </Botao>
      <Botao variante="secundario" icone="copiar" disabled={desligadas} onClick={aoAbrirResumo}>
        Copiar resumo para WhatsApp
      </Botao>
    </div>
  );
}
