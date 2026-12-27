import Button from '../Button/Button';
import Field from '../Field/Field';

/** Campo com o botão "Adicionar" ao lado, para montar uma lista. A tecla Enter também adiciona. */
export default function AddField({ aoAdicionar, ...campo }) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <Field
          {...campo}
          autoComplete="off"
          onKeyDown={(evento) => {
            if (evento.key !== 'Enter') return;
            evento.preventDefault();
            aoAdicionar();
          }}
        />
      </div>
      {/* Desce o tamanho do rótulo, para alinhar com o campo. */}
      <div className="pt-[calc(1lh+4px)] tipo-rotulo lg:pt-[calc(1lh+6px)] lg:*:h-12.5">
        <Button variante="secundario" onClick={aoAdicionar}>
          Adicionar
        </Button>
      </div>
    </div>
  );
}
