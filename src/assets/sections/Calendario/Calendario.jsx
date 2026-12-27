import { useRef, useState } from 'react';
import Button, { IconButton } from '../../components/Button/Button';
import Message from '../../components/Message/Message';
import { ModalLink, useOpenModal } from '../../components/Modal/Modal';
import Tag, { CORES_DE_TAG } from '../../components/Tag/Tag';
import { CartoesDeCompromisso } from '../ListaDeCompromissos/ListaDeCompromissos';
import { diasDoCalendario, futuros, mudarMes, ordenar, proximo } from '../../../utils/compromissos';
import { diaDaSemana, diaEMes, hojeEmBrasilia, nomeDoDia, nomeDoMes } from '../../../utils/datas';
import { enderecoDe, enderecoDeNovoNoDia } from '../../../utils/enderecos';

const DESLIZE = { anterior: 'animate-da-esquerda', seguinte: 'animate-da-direita' };

export default function Calendario({ compromissos, agora, podeCadastrar }) {
  const { mes, sentido, dias, diaEscolhido, escolher, trocarMes } = useCalendario(
    compromissos,
    agora,
  );
  const doDia = useRef(null);
  const abrirJanela = useOpenModal();
  const cadastrarNoDia = (data) => abrirJanela(enderecoDeNovoNoDia(data));

  const escolherEMostrar = (dia) => {
    escolher(dia.data);
    // No celular, o dia só tem pontos. Se já houver algo marcado, primeiro a pessoa vê o que é, e o
    // botão embaixo do dia abre o cadastro.
    const soTemPontos = !window.matchMedia('(min-width: 1024px)').matches;
    if (podeCadastrar && !(soTemPontos && dia.compromissos.length > 0)) {
      cadastrarNoDia(dia.data);
      return;
    }
    // Em tela baixa, os cartões do dia ficam escondidos abaixo do calendário.
    if (dia.compromissos.length > 0) requestAnimationFrame(() => mostrar(doDia.current));
  };

  return (
    <>
      <section
        aria-label="Calendário"
        className="animate-entrar flex flex-col gap-0.5 overflow-hidden rounded-card border border-borda-sutil bg-fundo-superficie px-2 pt-2 pb-3 lg:gap-2 lg:p-6"
      >
        <div className="flex items-center justify-between">
          <IconButton
            rotulo="Mês anterior"
            icone="esquerda"
            onClick={() => trocarMes('anterior')}
          />
          <h2 aria-live="polite" className="tipo-secao">
            {nomeDoMes(mes)}
          </h2>
          <IconButton rotulo="Próximo mês" icone="direita" onClick={() => trocarMes('seguinte')} />
        </div>
        <div aria-hidden="true" className="grid grid-cols-7 lg:gap-2">
          {dias.slice(0, 7).map(({ data }) => (
            <span key={data} className="text-center tipo-badge text-texto-secundario">
              {diaDaSemana(data)}
            </span>
          ))}
        </div>
        {/* A chave refaz a grade na troca de mês, e é isso que dispara o deslize. */}
        <div
          key={mes}
          className={`grid grid-cols-7 gap-y-0.5 lg:gap-2 ${sentido ? DESLIZE[sentido] : ''}`}
        >
          {dias.map((dia) => (
            <DiaDoCalendario key={dia.data} dia={dia} aoEscolher={() => escolherEMostrar(dia)} />
          ))}
        </div>
      </section>

      <ul aria-label="Tipos de compromisso" className="animate-entrar flex flex-wrap gap-2">
        {legenda(compromissos).map((tag) => (
          <li key={tag.nome} className="flex">
            <Tag tag={tag} />
          </li>
        ))}
      </ul>

      <div ref={doDia} aria-live="polite" className="scroll-mb-5">
        {diaEscolhido && (
          <CompromissosDoDia
            key={diaEscolhido.data}
            dia={diaEscolhido}
            aoCadastrar={podeCadastrar ? () => cadastrarNoDia(diaEscolhido.data) : undefined}
          />
        )}
      </div>
    </>
  );
}

/** Uma tag de cada, só das que aparecem no calendário, em ordem alfabética. */
function legenda(compromissos) {
  const tags = new Map(compromissos.map(({ tag }) => [tag.nome, tag]));
  return [...tags.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

function CompromissosDoDia({ dia: { data, compromissos }, aoCadastrar }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="animate-entrar tipo-secao">
          {nomeDoDia(data)}, {diaEMes(data)}
        </h2>
        {aoCadastrar && (
          <Button variante="secundario" tamanho="compacto" icone="mais" onClick={aoCadastrar}>
            Novo compromisso
          </Button>
        )}
      </div>
      {compromissos.length > 0 ? (
        <CartoesDeCompromisso
          compromissos={compromissos}
          endereco={({ id }) => enderecoDe('compromisso', id)}
        />
      ) : (
        <Message>Nenhum compromisso marcado</Message>
      )}
    </section>
  );
}

function mostrar(elemento) {
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  elemento?.scrollIntoView({ block: 'nearest', behavior: semMovimento ? 'auto' : 'smooth' });
}

/** Cabem quatro pontos no dia do celular. A lista embaixo mostra todos. */
const MAXIMO_DE_PONTOS = 4;

/**
 * O botão cobre o dia inteiro e escolhe o dia. No computador, os títulos ficam por cima dele e
 * abrem o compromisso direto.
 */
function DiaDoCalendario({ dia, aoEscolher }) {
  const { data, compromissos, doMes, ehHoje, escolhido } = dia;
  return (
    <div
      className={`relative flex h-11.5 min-w-0 flex-col items-center justify-center gap-1 rounded-controle border transition-colors duration-200 hover:bg-fundo-elevado lg:h-auto lg:min-h-25 lg:items-stretch lg:justify-start lg:p-2 ${escolhido ? 'border-texto-principal' : 'border-transparent lg:border-borda-sutil'} ${doMes ? 'text-texto-principal' : 'text-texto-secundario'}`}
    >
      <button
        type="button"
        onClick={aoEscolher}
        aria-pressed={escolhido}
        aria-current={ehHoje ? 'date' : undefined}
        aria-label={[`${nomeDoDia(data)}, ${diaEMes(data)}`, ...compromissos.map(descrever)].join(
          '. ',
        )}
        className="tipo-rotulo after:absolute after:-inset-px after:rounded-controle focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--foco,var(--texto-principal)) lg:text-left"
      >
        {Number(data.slice(8))}
      </button>
      <span className="flex h-1.5 gap-[3px] lg:hidden">
        {compromissos.slice(0, MAXIMO_DE_PONTOS).map(({ id, tag }) => (
          <span key={id} className={`size-1.5 rounded-full ${CORES_DE_TAG[tag.cor].ponto}`} />
        ))}
      </span>
      {compromissos.map((compromisso) => (
        <ModalLink
          key={compromisso.id}
          to={enderecoDe('compromisso', compromisso.id)}
          aria-label={descrever(compromisso)}
          title={compromisso.titulo}
          className={`relative hidden truncate rounded-tag px-1.5 py-[3px] tipo-badge transition duration-200 hover:brightness-110 active:scale-97 lg:block ${CORES_DE_TAG[compromisso.tag.cor].cores} ${compromisso.status === 'cancelado' ? 'line-through' : ''}`}
        >
          {compromisso.titulo}
        </ModalLink>
      ))}
    </div>
  );
}

const descrever = ({ titulo, status }) =>
  status === 'cancelado' ? `${titulo}, cancelado` : titulo;

/** Mês à vista, dia escolhido e o que há em cada dia. */
function useCalendario(compromissos, agora) {
  const hoje = hojeEmBrasilia(agora);
  // Abre no dia do próximo compromisso, como no Figma, ou em hoje quando não há nenhum.
  const [escolhido, escolher] = useState(() => proximo(futuros(compromissos, agora))?.data ?? hoje);
  const [mes, setMes] = useState(() => escolhido.slice(0, 7));
  // O calendário só desliza depois que a pessoa troca o mês.
  const [sentido, setSentido] = useState(null);

  const emOrdem = ordenar(compromissos);
  const dias = diasDoCalendario(mes).map((data) => ({
    data,
    compromissos: emOrdem.filter((compromisso) => compromisso.data === data),
    doMes: data.startsWith(mes),
    ehHoje: data === hoje,
    escolhido: data === escolhido,
  }));

  return {
    mes,
    sentido,
    dias,
    /** Vazio quando o dia escolhido ficou em outro mês. */
    diaEscolhido: dias.find((dia) => dia.escolhido),
    escolher,
    trocarMes: (novo) => {
      setSentido(novo);
      setMes(mudarMes(mes, novo === 'seguinte' ? 1 : -1));
    },
  };
}
