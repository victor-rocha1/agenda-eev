import { CartaoCarregando } from '../../componentes/CartaoCompromisso';

export function SecaoCarregando() {
  return (
    <div role="status" aria-label="Carregando a agenda" className="flex flex-col gap-3">
      <CartaoCarregando />
      <CartaoCarregando />
      <CartaoCarregando />
    </div>
  );
}
