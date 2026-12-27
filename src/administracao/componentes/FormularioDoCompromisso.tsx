import { useEffect, useRef, type FormEvent } from 'react';
import { Botao } from '../../componentes/Botao';
import { Campo, CampoLongo } from '../../componentes/Campo';
import { useJanela } from '../../componentes/Janela';
import { Chave, Escolha } from '../../componentes/Marcadores';
import { Opcoes } from '../../componentes/Opcoes';
import { OPCOES_DE_TIPO } from '../../componentes/Tag';
import { explicarTipo, PARTICIPANTES } from '../../compromissos/visibilidade';
import type { ControladorDoFormulario } from '../controladores/useControladorDoFormulario';
import { trocarTipo } from '../rascunho';

interface Props {
  controlador: ControladorDoFormulario;
  rotuloDeSalvar: string;
}

/** Campos do cadastro e da edição. Fecha a janela quando salva. */
export function FormularioDoCompromisso({ controlador, rotuloDeSalvar }: Props) {
  const { rascunho, mudar, erros, avisos } = controlador;
  const { fechar } = useJanela();
  const formulario = useRef<HTMLFormElement>(null);

  // Leva a pessoa ao primeiro campo com erro.
  useEffect(() => {
    if (Object.keys(erros).length > 0) {
      formulario.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalido]')
        ?.focus();
    }
    // Só depois de tentar salvar. Corrigir um campo não pode tirar o foco dele.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlador.tentativas]);

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (await controlador.enviar()) fechar();
  };

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={(evento) => void enviar(evento)}
      className="flex flex-col gap-5"
    >
      <Campo
        rotulo="Título"
        placeholder="Ex.: Missa da Juventude"
        value={rascunho.titulo}
        erro={erros.titulo}
        onChange={(evento) => mudar({ titulo: evento.target.value })}
      />

      <div className="flex flex-col gap-2">
        <span className="tipo-rotulo">Tipo de compromisso</span>
        <Opcoes
          rotulo="Tipo de compromisso"
          emGrade
          opcoes={OPCOES_DE_TIPO}
          valor={rascunho.tipo}
          aoMudar={(tipo) => mudar(trocarTipo(rascunho, tipo))}
        />
        <p role="status" className="tipo-apoio text-texto-secundario">
          {explicarTipo(rascunho.tipo)}
          {avisos.tipo && <span className="mt-1 block text-texto-principal">{avisos.tipo}</span>}
        </p>
      </div>

      {rascunho.tipo === 'reuniao' && (
        <Escolha
          rotulo="Quem participa"
          opcoes={PARTICIPANTES}
          valor={rascunho.participantes}
          erro={erros.participantes}
          aoMudar={(participantes) => mudar({ participantes })}
        />
      )}

      <Campo
        rotulo="Data"
        type="date"
        icone="calendario"
        value={rascunho.data}
        erro={erros.data}
        aviso={avisos.data}
        onChange={(evento) => mudar({ data: evento.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <Campo
          rotulo="Início"
          type="time"
          icone="relogio"
          value={rascunho.hora_inicio}
          erro={erros.hora_inicio}
          onChange={(evento) => mudar({ hora_inicio: evento.target.value })}
        />
        <Campo
          rotulo="Fim (opcional)"
          type="time"
          icone="relogio"
          value={rascunho.hora_fim}
          aviso={avisos.hora_fim}
          onChange={(evento) => mudar({ hora_fim: evento.target.value })}
        />
      </div>
      <Campo
        rotulo="Local"
        placeholder="Onde vai acontecer"
        value={rascunho.local}
        erro={erros.local}
        onChange={(evento) => mudar({ local: evento.target.value })}
      />
      <CampoLongo
        rotulo="Descrição (opcional)"
        placeholder="O que as pessoas precisam saber"
        value={rascunho.descricao}
        onChange={(evento) => mudar({ descricao: evento.target.value })}
      />
      <Chave
        rotulo="Exige preparo"
        explicacao="Só a equipe vê esta marcação."
        marcado={rascunho.exige_preparo}
        aoMudar={(exige_preparo) => mudar({ exige_preparo })}
      />

      {controlador.erroAoSalvar && (
        <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
          {controlador.erroAoSalvar}
        </p>
      )}
      <Botao type="submit" larguraTotal carregando={controlador.salvando}>
        {rotuloDeSalvar}
      </Botao>
    </form>
  );
}
