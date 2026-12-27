import { useRef } from 'react';
import { Aviso } from '../../componentes/Aviso';
import { BotaoIcone } from '../../componentes/BotaoIcone';
import { TagDeTipo, type TipoDeCompromisso } from '../../componentes/Tag';
import { diaDaSemana, diaEMes, nomeDoDia, nomeDoMes } from '../../datas/brasilia';
import { CartoesDeCompromisso } from '../componentes/CartoesDeCompromisso';
import { DiaDoCalendario } from '../componentes/DiaDoCalendario';
import type { CompromissoPublico } from '../compromisso';
import {
  useControladorDoCalendario,
  type DiaDoMes,
} from '../controladores/useControladorDoCalendario';

const LEGENDA: TipoDeCompromisso[] = ['missa', 'noite_louvor', 'intercessao', 'reuniao', 'missao'];
const DESLIZE = { anterior: 'animate-da-esquerda', seguinte: 'animate-da-direita' };

interface Props {
  /** Todos os compromissos públicos, inclusive os que já passaram. */
  compromissos: readonly CompromissoPublico[];
  agora: Date;
}

export function SecaoDoCalendario({ compromissos, agora }: Props) {
  const { mes, sentido, dias, diaEscolhido, escolher, trocarMes } = useControladorDoCalendario(
    compromissos,
    agora,
  );
  const doDia = useRef<HTMLDivElement>(null);

  const escolherEMostrar = (dia: DiaDoMes) => {
    escolher(dia.data);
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
          <BotaoIcone
            rotulo="Mês anterior"
            icone="esquerda"
            onClick={() => trocarMes('anterior')}
          />
          <h2 aria-live="polite" className="tipo-secao">
            {nomeDoMes(mes)}
          </h2>
          <BotaoIcone rotulo="Próximo mês" icone="direita" onClick={() => trocarMes('seguinte')} />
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
        {LEGENDA.map((tipo) => (
          <li key={tipo} className="flex">
            <TagDeTipo tipo={tipo} />
          </li>
        ))}
      </ul>

      <div ref={doDia} aria-live="polite" className="scroll-mb-5">
        {diaEscolhido && <CompromissosDoDia key={diaEscolhido.data} dia={diaEscolhido} />}
      </div>
    </>
  );
}

function CompromissosDoDia({ dia: { data, compromissos } }: { dia: DiaDoMes }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="animate-entrar tipo-secao">
        {nomeDoDia(data)}, {diaEMes(data)}
      </h2>
      {compromissos.length > 0 ? (
        <CartoesDeCompromisso compromissos={compromissos} />
      ) : (
        <Aviso>Nenhum compromisso marcado</Aviso>
      )}
    </section>
  );
}

function mostrar(elemento: HTMLElement | null) {
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  elemento?.scrollIntoView({ block: 'nearest', behavior: semMovimento ? 'auto' : 'smooth' });
}
