import { useRef } from 'react';
import { Aviso } from '../../componentes/Aviso';
import { Botao } from '../../componentes/Botao';
import { BotaoIcone } from '../../componentes/BotaoIcone';
import { useAbrirJanela } from '../../componentes/LinkDeJanela';
import { TagDeTipo } from '../../componentes/Tag';
import { diaDaSemana, diaEMes, nomeDoDia, nomeDoMes } from '../../datas/brasilia';
import { CartoesDeCompromisso } from '../../compromissos/componentes/CartoesDeCompromisso';
import { DiaDoCalendario } from '../componentes/DiaDoCalendario';
import type { CompromissoNaLista, TipoDeCompromisso } from '../../compromissos/compromisso';
import { enderecoDe, enderecoDeNovoNoDia } from '../../enderecos';
import {
  useControladorDoCalendario,
  type DiaDoMes,
} from '../controladores/useControladorDoCalendario';

const LEGENDA: TipoDeCompromisso[] = ['missa', 'noite_louvor', 'intercessao', 'reuniao', 'missao'];
const DESLIZE = { anterior: 'animate-da-esquerda', seguinte: 'animate-da-direita' };

interface Props {
  /** Todos os compromissos públicos, inclusive os que já passaram. */
  compromissos: readonly CompromissoNaLista[];
  agora: Date;
  /** Para o admin, tocar no dia também abre o cadastro. */
  podeCadastrar: boolean;
}

export function SecaoDoCalendario({ compromissos, agora, podeCadastrar }: Props) {
  const { mes, sentido, dias, diaEscolhido, escolher, trocarMes } = useControladorDoCalendario(
    compromissos,
    agora,
  );
  const doDia = useRef<HTMLDivElement>(null);
  const abrirJanela = useAbrirJanela();
  const cadastrarNoDia = (data: string) => abrirJanela(enderecoDeNovoNoDia(data));

  const escolherEMostrar = (dia: DiaDoMes) => {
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

interface PropsDoDia {
  dia: DiaDoMes;
  aoCadastrar: (() => void) | undefined;
}

function CompromissosDoDia({ dia: { data, compromissos }, aoCadastrar }: PropsDoDia) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="animate-entrar tipo-secao">
          {nomeDoDia(data)}, {diaEMes(data)}
        </h2>
        {aoCadastrar && (
          <Botao variante="secundario" tamanho="compacto" icone="mais" onClick={aoCadastrar}>
            Novo compromisso
          </Botao>
        )}
      </div>
      {compromissos.length > 0 ? (
        <CartoesDeCompromisso
          compromissos={compromissos}
          endereco={({ id }) => enderecoDe('compromisso', id)}
        />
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
