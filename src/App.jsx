import { Navigate, Route, Routes } from 'react-router';
import Agenda from './pages/Agenda';
import AreaRestrita, { Saida } from './pages/AreaRestrita';
import Conta from './pages/Conta';
import Entrar from './pages/Entrar';
import Lideranca from './pages/Lideranca';
import Musica from './pages/Musica';
import Privacidade from './pages/Privacidade';
import RepertorioDoCompromisso from './pages/RepertorioDoCompromisso';
import { ENDERECOS } from './utils/enderecos';

export default function App() {
  return (
    <Routes>
      {/* As janelas com endereço abrem por cima da página, que continua montada atrás delas. */}
      <Route element={<Agenda />}>
        <Route path={ENDERECOS.agenda} element={null} />
        <Route path={ENDERECOS.compromisso} element={null} />
        <Route element={<AreaRestrita area="lideranca" />}>
          <Route path={ENDERECOS.novoNaAgenda} element={null} />
        </Route>
      </Route>
      <Route path={ENDERECOS.entrar} element={<Entrar />} />
      <Route path={ENDERECOS.sair} element={<Saida />} />
      <Route path={ENDERECOS.privacidade} element={<Privacidade />} />
      <Route element={<AreaRestrita area="conta" />}>
        <Route path={ENDERECOS.conta} element={<Conta />} />
      </Route>
      <Route element={<AreaRestrita area="musica" />}>
        <Route element={<Musica />}>
          <Route path={ENDERECOS.musica} element={null} />
          <Route path={ENDERECOS.detalheDaMusica} element={null} />
        </Route>
        <Route path={ENDERECOS.repertorio} element={<RepertorioDoCompromisso />} />
      </Route>
      <Route element={<AreaRestrita area="lideranca" />}>
        <Route element={<Lideranca />}>
          <Route path={ENDERECOS.lideranca} element={null} />
          <Route path={ENDERECOS.novo} element={null} />
          <Route path={ENDERECOS.edicao} element={null} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={ENDERECOS.agenda} replace />} />
    </Routes>
  );
}
