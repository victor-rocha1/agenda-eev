import { Options, RadioGroup, Switch } from '../../components/Choice/Choice';
import Field, { LongField, SelectField } from '../../components/Field/Field';
import FormModal from '../../components/FormModal/FormModal';
import Suggestions from '../../components/Suggestions/Suggestions';
import { criarCompromissos } from '../../../data/compromissos';
import { sugerirLugares, tagsParaEscolher } from '../../../utils/cadastros';
import { explicarTag, QUEM_VE } from '../../../utils/compromissos';
import { avisos, trocarTag, validar } from '../../../utils/formulario';
import { useAgora } from '../../../utils/hooks';
import {
  compromissosParaCriar,
  explicarRepeticao,
  nomeDaRepeticao,
  podeCriarIntercessao,
  SEM_REPETICAO,
  trocarRepeticao,
  validarRepeticao,
} from '../../../utils/repeticao';
import useFormulario from '../../../utils/useFormulario';

/** "opcoes" são as tags e os endereços salvos. */
export default function FormularioDeCompromisso({ inicial, opcoes, aoSalvar, aoFechar }) {
  const controlador = useCompromisso({
    inicial: { ...SEM_REPETICAO, ...inicial },
    opcoes,
    salvar: async (rascunho) => {
      const lista = compromissosParaCriar(rascunho, opcoes.tags);
      await criarCompromissos(lista);
      aoSalvar(lista.length > 1 ? `${lista.length} compromissos salvos.` : 'Compromisso salvo.');
    },
  });
  const { rascunho } = controlador;
  const comIntercessao = podeCriarIntercessao(rascunho.tipo, opcoes.tags);
  const vaiCriarMais = rascunho.repetir || (comIntercessao && rascunho.com_intercessao);
  return (
    <JanelaDoCompromisso
      titulo="Novo compromisso"
      controlador={controlador}
      rotuloDeSalvar={vaiCriarMais ? 'Salvar compromissos' : 'Salvar compromisso'}
      aoFechar={aoFechar}
    >
      <Repeticao {...controlador} comIntercessao={comIntercessao} />
    </JanelaDoCompromisso>
  );
}

function Repeticao({ rascunho, mudar, erros, comIntercessao }) {
  const { data, repetir, ate, com_intercessao } = rascunho;
  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-5 lg:flex-row lg:gap-3 lg:*:flex-1">
          <SelectField
            rotulo="Repetir"
            value={repetir ? 'sim' : 'nao'}
            onChange={(evento) => mudar(trocarRepeticao(rascunho, evento.target.value === 'sim'))}
          >
            <option value="nao">Não repete</option>
            <option value="sim">{nomeDaRepeticao(data)}</option>
          </SelectField>
          {repetir && (
            <Field
              rotulo="Até"
              type="date"
              icone="calendario"
              value={ate}
              erro={erros.ate}
              onChange={(evento) => mudar({ ate: evento.target.value })}
            />
          )}
        </div>
        <p role="status" className="tipo-apoio text-texto-secundario empty:hidden">
          {explicarRepeticao(rascunho)}
        </p>
      </div>
      {comIntercessao && (
        <Switch
          rotulo="Agendar a Intercessão junto"
          explicacao={`Na sexta antes ${repetir ? 'de cada uma' : 'dela'}, das 19h30 às 22h00.`}
          marcado={com_intercessao}
          aoMudar={(marcado) => mudar({ com_intercessao: marcado })}
        />
      )}
    </>
  );
}

/** Janela do cadastro e da edição. "children" são os campos que só o cadastro tem. */
export function JanelaDoCompromisso({ controlador, children, ...janela }) {
  return (
    <FormModal {...janela} controlador={controlador} oQueMudou="Você mudou este compromisso.">
      <Campos {...controlador}>{children}</Campos>
    </FormModal>
  );
}

/** O formulário com a tag escolhida e os recados. "tagSalva" só existe na edição. */
export function useCompromisso({ inicial, tagSalva, opcoes, salvar }) {
  const tags = tagsParaEscolher(opcoes.tags, inicial.tipo);
  const tagDe = (rascunho) => tags.find(({ codigo }) => codigo === rascunho.tipo);
  const formulario = useFormulario({
    inicial,
    validar: (rascunho) => ({
      ...validar(rascunho, tagDe(rascunho)),
      ...validarRepeticao(rascunho),
    }),
    salvar,
  });
  const { rascunho } = formulario;
  const tag = tagDe(rascunho);
  return {
    ...formulario,
    tags,
    tag,
    lugares: opcoes.enderecos,
    avisos: avisos(rascunho, { tag, tagSalva }, useAgora()),
  };
}

function Campos({ rascunho, mudar, erros, avisos: recados, tags, tag, lugares, children }) {
  return (
    <>
      <Field
        rotulo="Título"
        placeholder="Ex.: Missa da Juventude"
        value={rascunho.titulo}
        erro={erros.titulo}
        onChange={(evento) => mudar({ titulo: evento.target.value })}
      />

      <div className="flex flex-col gap-2">
        <span className="tipo-rotulo">Tipo de compromisso</span>
        <Options
          rotulo="Tipo de compromisso"
          emGrade
          opcoes={tags.map(({ codigo, nome }) => ({ valor: codigo, rotulo: nome }))}
          valor={rascunho.tipo}
          aoMudar={(codigo) =>
            mudar(
              trocarTag(
                rascunho,
                tags.find((outra) => outra.codigo === codigo),
              ),
            )
          }
        />
        <p role="status" className="tipo-apoio text-texto-secundario">
          {explicarTag(tag)}
          {recados.tipo && <span className="mt-1 block text-texto-principal">{recados.tipo}</span>}
        </p>
      </div>

      {!tag.quem_ve && (
        <RadioGroup
          rotulo="Quem vê"
          opcoes={QUEM_VE}
          valor={rascunho.quem_ve}
          erro={erros.quem_ve}
          aoMudar={(quem_ve) => mudar({ quem_ve })}
        />
      )}

      <Field
        rotulo="Data"
        type="date"
        icone="calendario"
        value={rascunho.data}
        erro={erros.data}
        aviso={recados.data}
        onChange={(evento) => mudar({ data: evento.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field
          rotulo="Início (opcional)"
          type="time"
          icone="relogio"
          value={rascunho.hora_inicio}
          erro={erros.hora_inicio}
          onChange={(evento) => mudar({ hora_inicio: evento.target.value })}
        />
        <Field
          rotulo="Fim (opcional)"
          type="time"
          icone="relogio"
          value={rascunho.hora_fim}
          aviso={recados.hora_fim}
          onChange={(evento) => mudar({ hora_fim: evento.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Field
          rotulo="Local (opcional)"
          placeholder="Onde vai acontecer"
          autoComplete="off"
          value={rascunho.local}
          onChange={(evento) => mudar({ local: evento.target.value })}
        />
        <Suggestions
          opcoes={sugerirLugares(lugares, rascunho.local).map(({ id, nome, endereco }) => ({
            id,
            nome,
            apoio: endereco ?? 'Endereço salvo',
          }))}
          icone="local"
          aoEscolher={({ nome }) => mudar({ local: nome })}
        />
      </div>
      <LongField
        rotulo="Descrição (opcional)"
        placeholder="O que as pessoas precisam saber"
        value={rascunho.descricao}
        onChange={(evento) => mudar({ descricao: evento.target.value })}
      />
      {children}
      <Switch
        rotulo="Exige preparo"
        explicacao="Só a equipe vê esta marcação."
        marcado={rascunho.exige_preparo}
        aoMudar={(exige_preparo) => mudar({ exige_preparo })}
      />
    </>
  );
}
