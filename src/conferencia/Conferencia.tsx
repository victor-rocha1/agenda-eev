import { useState, type ReactNode } from 'react';
import { Botao } from '../componentes/Botao';
import { BotaoGoogle } from '../componentes/BotaoGoogle';
import { BotaoIcone } from '../componentes/BotaoIcone';
import { Cabecalho } from '../componentes/Cabecalho';
import { Campo, CampoSelecao } from '../componentes/Campo';
import {
  CartaoCarregando,
  CartaoCompromisso,
  type Compromisso,
} from '../componentes/CartaoCompromisso';
import { Icone } from '../componentes/Icone';
import { Janela } from '../componentes/Janela';
import { Opcoes } from '../componentes/Opcoes';
import { SeloExigePreparo, TagCancelado, TagDeTipo } from '../componentes/Tag';
import { ApoioDoTopo, TituloDaAgenda, TituloDaTela, Topo } from '../componentes/Topo';
import { formatarData, formatarPeriodo } from '../datas/brasilia';

const reuniao: Compromisso = {
  titulo: 'Reunião do Grupo',
  tipo: 'reuniao',
  data: '2025-12-27',
  hora_inicio: '19:00',
  hora_fim: '21:00',
  local: 'Salão Paroquial',
  status: 'ativo',
};
const vigilia: Compromisso = {
  titulo: 'Vigília Jovem',
  tipo: 'noite_louvor',
  data: '2026-01-09',
  hora_inicio: '21:00',
  hora_fim: '23:00',
  local: 'Capela',
  status: 'cancelado',
};
const semFim: Compromisso = {
  titulo: 'Missão na Comunidade com um título bem mais comprido que o normal',
  tipo: 'missao',
  data: '2026-01-11',
  hora_inicio: '08:00',
  hora_fim: null,
  local: 'Praça da Matriz, ao lado do salão da comunidade Nossa Senhora Aparecida',
  status: 'ativo',
};

const menu = [
  { rotulo: 'Agenda', href: '#agenda', ativo: true },
  { rotulo: 'Música', href: '#musica' },
  { rotulo: 'Admin', href: '#admin' },
];

const semAcao = () => undefined;

export default function Conferencia() {
  const [visualizacao, setVisualizacao] = useState<'lista' | 'calendario'>('lista');
  const [periodo, setPeriodo] = useState<'7' | '30' | 'tudo'>('7');
  const [janela, setJanela] = useState<'detalhe' | 'cancelar' | null>(null);
  const fechar = () => setJanela(null);

  return (
    <>
      <Topo cabecalho={<Cabecalho hrefDeEntrar="#entrar" />}>
        <TituloDaAgenda />
        <ApoioDoTopo>Próximo: sáb, 27/12, 19h00, Salão Paroquial</ApoioDoTopo>
      </Topo>

      <main className="flex flex-col gap-10 px-5 pt-1 pb-10 lg:px-20 lg:pt-2 lg:pb-18">
        <Secao titulo="Compromisso">
          <div className="flex flex-col gap-3">
            <CartaoCompromisso href="#compromisso" compromisso={reuniao} />
            <CartaoCompromisso href="#compromisso" compromisso={reuniao} exigePreparo />
            <CartaoCompromisso href="#compromisso" compromisso={vigilia} />
            <CartaoCompromisso href="#compromisso" compromisso={semFim} exigePreparo />
            <CartaoCarregando />
          </div>
        </Secao>

        <Secao titulo="Botões">
          <Fila>
            <Botao icone="mais">Novo compromisso</Botao>
            <Botao variante="secundario" icone="copiar">
              Copiar resumo
            </Botao>
            <Botao variante="discreto">Voltar</Botao>
            <Botao tamanho="compacto">Analisar</Botao>
            <Botao tamanho="compacto" variante="secundario" icone="editar">
              Editar
            </Botao>
            <BotaoIcone rotulo="Editar" icone="editar" />
          </Fila>
          <Fila>
            <Botao disabled icone="copiar">
              Copiar texto
            </Botao>
            <Botao disabled variante="secundario">
              Desligado
            </Botao>
            <BotaoIcone disabled rotulo="Mês anterior" icone="esquerda" />
            <Botao carregando>Salvando</Botao>
            <Botao carregando variante="secundario">
              Copiando
            </Botao>
            <BotaoIcone carregando rotulo="Excluir" icone="lixeira" />
          </Fila>
        </Secao>

        <Secao titulo="Botão Google">
          <div className="grid max-w-77 gap-3 lg:max-w-none lg:grid-cols-[repeat(3,308px)]">
            <BotaoGoogle />
            <BotaoGoogle carregando />
            <BotaoGoogle disabled />
          </div>
        </Secao>

        <Secao titulo="Campos">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Campo rotulo="Vazio" placeholder="Nome da música" />
            <Campo rotulo="Preenchido" defaultValue="Kyrie" />
            <Campo rotulo="Erro" erro="Preencha o nome ou o link para salvar." />
            <Campo rotulo="Desligado" defaultValue="victor@exemplo.com" disabled />
            <Campo rotulo="Carregando" defaultValue="Ana" carregando />
            <CampoSelecao rotulo="Seleção">
              <option>Todos</option>
              <option>Missa</option>
            </CampoSelecao>
          </div>
        </Secao>

        <Secao titulo="Opções">
          <Opcoes
            rotulo="Visualização"
            valor={visualizacao}
            aoMudar={setVisualizacao}
            opcoes={[
              { valor: 'lista', rotulo: 'Lista' },
              { valor: 'calendario', rotulo: 'Calendário' },
            ]}
          />
          <Opcoes
            rotulo="Período"
            valor={periodo}
            aoMudar={setPeriodo}
            opcoes={[
              { valor: '7', rotulo: '7 dias' },
              { valor: '30', rotulo: '30 dias' },
              { valor: 'tudo', rotulo: 'Desligada', desligada: true },
            ]}
          />
        </Secao>

        <Secao titulo="Tags e selos">
          <Fila>
            <TagDeTipo tipo="missa" />
            <TagDeTipo tipo="noite_louvor" />
            <TagDeTipo tipo="missao" />
            <TagDeTipo tipo="ensaio" />
            <TagDeTipo tipo="reuniao" />
            <TagCancelado />
            <SeloExigePreparo />
          </Fila>
        </Secao>

        <Secao titulo="Janela">
          <Fila>
            <Botao variante="secundario" onClick={() => setJanela('detalhe')}>
              Abrir detalhe
            </Botao>
            <Botao variante="secundario" onClick={() => setJanela('cancelar')}>
              Abrir confirmação
            </Botao>
          </Fila>
        </Secao>
      </main>

      <Topo cabecalho={<Cabecalho conta={{ nome: 'Victor', menu, aoSair: semAcao }} />}>
        <TituloDaTela>Administração</TituloDaTela>
        <ApoioDoTopo>Cadastre e organize todos os compromissos.</ApoioDoTopo>
      </Topo>

      {janela === 'detalhe' && (
        <Janela titulo="Missa da Juventude" aoFechar={fechar}>
          <div className="flex">
            <TagDeTipo tipo="missa" />
          </div>
          <ul className="flex flex-col gap-3">
            <Dado icone="calendario">{formatarData('2025-12-28')}</Dado>
            <Dado icone="relogio">{formatarPeriodo('19:00', '20:30')}</Dado>
            <Dado icone="local">Matriz</Dado>
          </ul>
          <div className="flex flex-col gap-1">
            <h3 className="tipo-rotulo">Descrição</h3>
            <p className="text-texto-secundario">
              Missa animada pelo ministério. Convide sua família e seus amigos.
            </p>
          </div>
          <Botao variante="secundario" icone="copiar" larguraTotal>
            Copiar este compromisso
          </Botao>
        </Janela>
      )}

      {janela === 'cancelar' && (
        <Janela titulo="Cancelar Noite de Louvor?" aoFechar={fechar}>
          <Campo rotulo="Motivo (opcional)" defaultValue="Chuva forte, a quadra ficou alagada." />
          <div className="flex flex-col-reverse gap-2.5 lg:flex-row lg:gap-3">
            <Botao variante="discreto" larguraTotal onClick={fechar}>
              Voltar
            </Botao>
            <Botao icone="cancelar" larguraTotal>
              Cancelar evento
            </Botao>
          </div>
        </Janela>
      )}
    </>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="tipo-secao">{titulo}</h2>
      {children}
    </section>
  );
}

function Fila({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

function Dado({
  icone,
  children,
}: {
  icone: 'calendario' | 'relogio' | 'local';
  children: string;
}) {
  return (
    <li className="flex gap-2.5">
      <Icone nome={icone} className="mt-0.5 size-5 text-texto-secundario" />
      {children}
    </li>
  );
}
