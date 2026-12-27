import { useNavigate } from 'react-router';
import { Options } from '../../components/Choice/Choice';
import { usePode } from '../../../data/sessao';
import { ENDERECOS } from '../../../utils/enderecos';

const ABAS = [
  { valor: ENDERECOS.lideranca, rotulo: 'Calendário' },
  { valor: ENDERECOS.acessos, rotulo: 'Acessos' },
];

/** Quem só tem permissão para uma das duas não precisa escolher. */
export default function AbasDaLideranca({ atual }) {
  const navegar = useNavigate();
  const cadastra = usePode('cadastrar_compromissos');
  const gerencia = usePode('gerenciar_acessos');
  if (!cadastra || !gerencia) return null;
  return (
    <Options
      rotulo="Área da Liderança"
      opcoes={ABAS}
      valor={atual}
      aoMudar={(endereco) => endereco !== atual && navegar(endereco)}
    />
  );
}
