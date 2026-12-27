import { useState, type FormEvent } from 'react';
import { Botao } from '../../componentes/Botao';
import { Campo } from '../../componentes/Campo';
import { Janela } from '../../componentes/Janela';

interface Props {
  aoAdicionar: (nome: string) => void;
  aoFechar: () => void;
}

export function JanelaDoNovoBloco({ aoAdicionar, aoFechar }: Props) {
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState<string>();
  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    if (nome.trim() === '') setErro('Preencha o nome do bloco.');
    else aoAdicionar(nome);
  };
  return (
    <Janela titulo="Adicionar bloco" aoFechar={aoFechar}>
      <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
        <Campo
          rotulo="Nome do bloco"
          placeholder="Ex.: Ação de Graças"
          autoComplete="off"
          value={nome}
          erro={erro}
          onChange={(evento) => {
            setNome(evento.target.value);
            setErro(undefined);
          }}
        />
        <div className="flex flex-col gap-2.5">
          <Botao type="submit" larguraTotal>
            Adicionar bloco
          </Botao>
          <Botao variante="discreto" larguraTotal onClick={aoFechar}>
            Cancelar
          </Botao>
        </div>
      </form>
    </Janela>
  );
}
