import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Botao } from './Botao';
import { BotaoGoogle } from './BotaoGoogle';
import { Campo } from './Campo';
import { CartaoCompromisso, type Compromisso } from './CartaoCompromisso';

const missa: Compromisso = {
  titulo: 'Missa da Juventude',
  tipo: 'missa',
  data: '2025-12-28',
  hora_inicio: '19:00',
  hora_fim: null,
  local: 'Matriz',
  status: 'ativo',
};

describe('Botao', () => {
  it('carregando, não repete a ação, avisa o leitor de tela e mantém o foco', async () => {
    const aoClicar = vi.fn();
    render(
      <Botao carregando onClick={aoClicar}>
        Salvar nome
      </Botao>,
    );
    const botao = screen.getByRole('button', { name: 'Salvar nome' });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(botao);
    expect(aoClicar).not.toHaveBeenCalled();
    expect(botao.getAttribute('aria-busy')).toBe('true');
    expect(document.activeElement).toBe(botao);
  });

  it('carregando, não envia o formulário', async () => {
    const aoEnviar = vi.fn((evento: React.FormEvent) => evento.preventDefault());
    render(
      <form onSubmit={aoEnviar}>
        <Botao type="submit" carregando>
          Salvar
        </Botao>
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(aoEnviar).not.toHaveBeenCalled();
  });

  it('desligado, não responde ao clique', async () => {
    const aoClicar = vi.fn();
    render(<BotaoGoogle disabled onClick={aoClicar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Entrar com Google' }));
    expect(aoClicar).not.toHaveBeenCalled();
  });
});

describe('Campo', () => {
  it('liga o rótulo e a mensagem de erro ao campo', () => {
    render(<Campo rotulo="Título" erro="Preencha o título." />);
    const campo = screen.getByLabelText('Título');
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    const idDoErro = campo.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(idDoErro)?.textContent).toBe('Preencha o título.');
  });
});

describe('CartaoCompromisso', () => {
  it('mostra data, horário, local e tipo, sem inventar horário de fim', () => {
    render(<CartaoCompromisso href="/x" compromisso={missa} />);
    const texto = screen.getByRole('link').textContent;
    for (const parte of ['Dom', '28/12', 'Missa da Juventude', '19h00', 'Matriz', 'Missa'])
      expect(texto).toContain(parte);
    expect(texto).not.toContain('às');
    expect(texto).not.toContain('Exige preparo');
    expect(texto).not.toContain('[CANCELADO]');
  });

  it('escreve [CANCELADO], sem depender só do risco', () => {
    render(<CartaoCompromisso href="/x" compromisso={{ ...missa, status: 'cancelado' }} />);
    expect(screen.getByText('[CANCELADO]')).toBeDefined();
    expect(screen.getByText('Missa da Juventude').className).toContain('line-through');
  });

  it('mostra "Exige preparo" só quando a tela pede', () => {
    render(<CartaoCompromisso href="/x" compromisso={missa} exigePreparo />);
    expect(screen.getByText('Exige preparo')).toBeDefined();
  });
});
