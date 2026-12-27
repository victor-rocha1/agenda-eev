import { Icone } from '../../componentes/Icone';
import { useSessao } from '../../sessao/sessao';

/** Só para quem entrou e ainda não tem papel. */
export function AvisoDeAcesso() {
  const { pessoa } = useSessao();
  if (!pessoa || pessoa.papel !== null) return null;
  return (
    <aside
      aria-label="Seu acesso"
      className="flex gap-3 rounded-card border border-borda-sutil bg-fundo-elevado px-4 py-3.5 lg:px-6 lg:py-4.5"
    >
      <Icone nome="relogio" className="size-5" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="tipo-forte">Você está vendo a agenda pública</p>
        <p className="tipo-apoio break-words text-texto-secundario">
          Você entrou com {pessoa.email}. Se é da equipe de música ou da administração, peça a
          liberação à liderança.
        </p>
      </div>
    </aside>
  );
}
