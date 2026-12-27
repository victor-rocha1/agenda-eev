import type { FormEvent, ReactNode } from 'react';
import { Botao } from '../../componentes/Botao';
import { Campo } from '../../componentes/Campo';
import { nomeDoPapel, type Pessoa } from '../../sessao/papel';
import type { useControladorDaConta } from '../controladores/useControladorDaConta';

interface Props {
  pessoa: Pessoa;
  controlador: ReturnType<typeof useControladorDaConta>;
}

export function SecaoDosDados({ pessoa, controlador }: Props) {
  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    void controlador.salvar();
  };
  return (
    <>
      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <Campo
          rotulo="Nome"
          autoComplete="name"
          value={controlador.nome}
          erro={controlador.erroNoNome}
          onChange={(evento) => controlador.mudarNome(evento.target.value)}
        />
        <Informacao titulo="E-mail" explicacao="Vem da sua conta Google.">
          <p className="break-words">{pessoa.email}</p>
        </Informacao>
        <Informacao titulo="Acesso" explicacao="Definido pela liderança.">
          <p className="my-1 w-fit rounded-tag bg-texto-principal px-2 py-1 tipo-badge text-texto-invertido">
            {nomeDoPapel(pessoa.papel)}
          </p>
        </Informacao>
        {controlador.erroAoSalvar && (
          <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
            {controlador.erroAoSalvar}
          </p>
        )}
        <Botao type="submit" larguraTotal carregando={controlador.salvando}>
          Salvar nome
        </Botao>
      </form>
      <hr className="border-borda-sutil" />
      <Botao variante="discreto" icone="lixeira" larguraTotal onClick={controlador.abrirExclusao}>
        Excluir minha conta
      </Botao>
    </>
  );
}

interface PropsDaInformacao {
  titulo: string;
  explicacao: string;
  children: ReactNode;
}

/** Dado que a pessoa vê, mas não muda. */
function Informacao({ titulo, explicacao, children }: PropsDaInformacao) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="tipo-rotulo">{titulo}</h2>
      {children}
      <p className="tipo-apoio text-texto-secundario">{explicacao}</p>
    </div>
  );
}
