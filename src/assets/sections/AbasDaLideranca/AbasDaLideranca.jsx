import { useNavigate } from 'react-router';
import { Options } from '../../components/Choice/Choice';
import { usePode } from '../../../data/sessao';
import { enderecoDoCadastro, ENDERECOS } from '../../../utils/enderecos';

/** Só as áreas que a pessoa abre. Quem tem uma só não precisa escolher. */
export default function AbasDaLideranca({ atual }) {
  const navegar = useNavigate();
  const cadastra = usePode('cadastrar_compromissos');
  const gerencia = usePode('gerenciar_acessos');
  const cuidaDosCadastros = usePode('gerenciar_cadastros');
  const abas = [
    cadastra && { valor: ENDERECOS.lideranca, rotulo: 'Calendário' },
    gerencia && { valor: ENDERECOS.acessos, rotulo: 'Acessos' },
    // No calendário há um botão para os cadastros. Quem não abre o calendário entra por aqui.
    !cadastra &&
      cuidaDosCadastros && { valor: enderecoDoCadastro('tags'), rotulo: 'Tags e modelos' },
  ].filter(Boolean);
  if (abas.length < 2) return null;
  return (
    <Options
      rotulo="Área da Liderança"
      opcoes={abas}
      valor={atual}
      aoMudar={(endereco) => endereco !== atual && navegar(endereco)}
    />
  );
}
