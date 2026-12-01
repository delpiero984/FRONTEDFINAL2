import { Link } from "react-router";
import InsigniaEstado from "./InsigniaEstado.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { dinero } from "../utils/formato.js";

const BOTON_SECUNDARIO =
  "text-[#261915] text-xs font-bold border border-[#EFE2DC] bg-white rounded-xl px-5 py-2.5 text-center hover:bg-[#FAF7F5] transition-colors";

export default function FilaPedido({ pedido }) {
  const listo = pedido.estado === "listo";
  const { setCodigoElegido } = useCarrito();
  const ruta = "/pedido";

  const tarjeta = listo
    ? "border-2 border-[#5B9B2E] bg-[#EAF5E1]"
    : "border border-[#EFE2DC] bg-white";
  const apagado = listo ? "text-[#5B9B2E]" : "text-[#7C6960]";

  return (
    <div className={`px-6 py-4 w-full rounded-2xl ${tarjeta}`}>
      <div className="flex items-center justify-between gap-4">
        <div className="text-left min-w-50">
          <span className="block text-[#261915] text-base font-bold">
            {pedido.local}
          </span>
          <span className={`block text-sm font-bold ${apagado}`}>
            {pedido.codigo}
          </span>
          {pedido.items &&
            pedido.items.map((i) => (
              <span
                key={i.nombre}
                className="block text-xs font-medium text-[#261915] mt-1"
              >
                {i.cantidad} × {i.nombre}
              </span>
            ))}
        </div>

        <div className="text-left flex-1">
          <span
            className={`block tracking-wider uppercase text-[10px] font-semibold ${apagado}`}
          >
            RECOJO
          </span>
          <span className="block text-[#261915] text-sm font-bold">
            {pedido.hora}
          </span>
        </div>

        <div className="text-left flex-1">
          <span
            className={`block tracking-wider uppercase text-[10px] font-semibold ${apagado}`}
          >
            FECHA
          </span>
          <span className={`block text-sm font-medium ${apagado}`}>
            {pedido.fecha}
          </span>
        </div>

        <div className="text-left flex-1">
          <span
            className={`block tracking-wider uppercase text-[10px] font-semibold ${apagado}`}
          >
            ÍTEMS
          </span>
          <span className={`block text-sm font-medium ${apagado}`}>
            {pedido.productos}{" "}
            {pedido.productos === 1 ? "producto" : "productos"}
          </span>
        </div>

        <div className="text-left flex-1">
          <span
            className={`block tracking-wider uppercase text-[10px] font-semibold ${apagado}`}
          >
            TOTAL
          </span>
          <span className="block text-[#261915] text-base font-bold">
            {dinero(pedido.total)}
          </span>
        </div>

        <div className="flex items-center justify-end gap-3 min-w-120">
          {pedido.estado === "rechazado" || pedido.estado === "cancelado" || pedido.estado === "no_recogido" ? (
            <Link to={ruta} onClick={() => setCodigoElegido(pedido.codigo)}>
              <InsigniaEstado estado={pedido.estado} />
            </Link>
          ) : (
            <InsigniaEstado estado={pedido.estado} />
          )}

          {(pedido.estado === "recibido" || pedido.estado === "preparacion") && (
            <Link
              to={ruta}
              onClick={() => setCodigoElegido(pedido.codigo)}
              className="text-[#D6402F] text-xs font-bold rounded-xl px-5 py-2.5 text-center bg-white border border-[#D6402F] hover:bg-[#FDF0ED] transition-colors"
            >
              Ver avance
            </Link>
          )}

          {pedido.estado === "listo" && (
            <Link
              to={ruta}
              onClick={() => setCodigoElegido(pedido.codigo)}
              className="text-white text-xs font-bold rounded-xl px-5 py-2.5 text-center bg-[#D6402F] hover:bg-[#B83223] transition-colors"
            >
              Ver código
            </Link>
          )}

          {(pedido.estado === "entregado" || pedido.estado === "rechazado") && (
            <button type="button" className={BOTON_SECUNDARIO}>
              Repetir
            </button>
          )}

          {pedido.estado === "entregado" && (
            <button
              type="button"
              className="text-white text-xs font-bold rounded-xl px-5 py-2.5 text-center bg-[#5B9B2E] hover:bg-[#4a8224] transition-colors"
            >
              Calificar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
