import PantallaCentrada from "./PantallaCentrada.jsx";
import InsigniaEstado from "./InsigniaEstado.jsx";
import { dinero } from "../utils/formato.js";

export default function DetalleRechazado({ pedido }) {
  return (
    <PantallaCentrada>
      <div className="bg-white rounded-xl px-8 py-4 max-w-md w-full">
        <div className="flex justify-between items-center">
          <h1 className="text-[#261915] font-extrabold text-xl">
            {pedido.codigo}
          </h1>
          <InsigniaEstado estado={pedido.estado} />
        </div>

        {pedido.items.map((item) => (
          <div key={item.nombre} className="flex gap-8 my-4">
            <p className="text-[#261915] text-sm text-left flex-1 font-medium">
              {item.cantidad} × {item.nombre}
            </p>
            <span className="text-[#261915] text-sm font-extrabold">
              {dinero(item.importe)}
            </span>
          </div>
        ))}

        {pedido.estado === "rechazado" && pedido.motivoRechazo && (
          <div className="border border-[#FCEAE7] bg-[#FCEAE7] rounded-xl px-4 py-3 my-4 text-left">
            <p className="text-[#AB3024] text-xs font-bold">
              El local rechazó tu pedido: {pedido.motivoRechazo}
            </p>
            {pedido.detalleRechazo && (
              <p className="text-[#AB3024] text-xs font-medium mt-1">{pedido.detalleRechazo}</p>
            )}
          </div>
        )}

        {pedido.estado === "no_recogido" && (
          <div className="border border-[#FCEAE7] bg-[#FCEAE7] rounded-xl px-4 py-3 my-4 text-left">
            <p className="text-[#AB3024] text-xs font-bold">
              El local marcó este pedido como no recogido: pasó el tiempo de tolerancia desde tu franja.
            </p>
          </div>
        )}

        <p className="text-[#7C6960] text-xs text-left font-medium my-4">
          No se realizó ningún cobro. El pago siempre ocurre en el punto de
          recojo.
        </p>

        <div className="flex my-4 gap-4">
          <button
            type="button"
            className="text-white border border-[#D6402F] bg-[#D6402F] hover:bg-[#ba4b41] px-4 py-2 rounded-xl"
          >
            Pedir en otro local
          </button>
          <button
            type="button"
            className="text-[#261915] border border-[#FCEAE7] bg-white hover:bg-gray-200 px-4 py-2 rounded-lg"
          >
            Repetir con otros productos
          </button>
        </div>
      </div>
    </PantallaCentrada>
  );
}
