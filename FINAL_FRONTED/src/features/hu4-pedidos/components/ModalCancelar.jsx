import { dinero } from "../utils/formato.js";

export default function ModalCancelar({ pedido, onMantener, onCancelar }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center px-4 z-50">
      <div className="bg-white rounded-xl px-8 py-6 max-w-md w-full">
        <div className="flex gap-3 my-4">
          <div className="w-10 h-10 shrink-0 rounded-full bg-[#FCEAE7] flex items-center justify-center text-2xl font-extrabold text-[#D6402F]">
            !
          </div>
          <div className="text-left">
            <h2 className="text-[#261915] text-xl font-extrabold">
              ¿Cancelar el pedido {pedido.codigo}?
            </h2>
            <p className="text-[#7C6960] text-xs">
              {pedido.local} ya podría haber iniciado la preparación. Esta
              acción no se puede deshacer.
            </p>
          </div>
        </div>

        <div className="my-4 bg-[#FFF3E0] rounded-xl border border-[#dfa84f]">
          <p className="text-[#a77422] text-xs text-left px-3 py-3 font-medium">
            Puedes cancelar hasta 20 minutos antes de tu franja. Faltan{" "}
            {pedido.faltanMinutos} minutos para las {pedido.hora}.
          </p>
        </div>

        <div className="flex gap-8">
          <p className="text-[#7C6960] text-xs text-left flex-1 font-medium">
            {pedido.productos} ítems · recojo {pedido.hora} del {pedido.fecha}
          </p>
          <span className="text-[#261915] text-xs font-extrabold">
            {dinero(pedido.total)}
          </span>
        </div>

        <div className="flex justify-end items-end my-4 gap-4">
          <button
            type="button"
            onClick={onMantener}
            className="text-[#261915] border border-[#EFE2DC] bg-white hover:bg-gray-200 px-4 py-2 rounded-lg"
          >
            Mantener pedido
          </button>
          <button
            type="button"
            onClick={onCancelar}
            className="text-white border border-[#AB3024] bg-[#AB3024] hover:bg-[#ba4b41] px-4 py-2 rounded-xl"
          >
            Sí, cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
