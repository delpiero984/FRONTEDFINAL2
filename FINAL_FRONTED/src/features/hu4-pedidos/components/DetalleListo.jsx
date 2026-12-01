import { Link } from "react-router";
import InsigniaEstado from "./InsigniaEstado.jsx";
import LineaTiempo from "./LineaTiempo.jsx";
import ItemsDelPedido from "./ItemsDelPedido.jsx";

export default function DetalleListo({ pedido }) {
  return (
    <div className="max-w-5xl mx-auto my-6 px-4 space-y-6">
      <p className="text-xs text-[#7C6960] font-medium">
        <Link to="/pedidos" className="hover:underline">
          Mis pedidos
        </Link>{" "}
        <span className="mx-1">›</span>{" "}
        <strong className="text-[#261915]">{pedido.codigo}</strong>
      </p>

      <div className="border border-[#D0E2C2] bg-[#EAF3E4] rounded-2xl py-3 px-6 text-center">
        <p className="text-xs font-medium text-[#275317]">
          ✓ Tu pedido está listo. {pedido.local} lo guarda hasta las{" "}
          {pedido.guardaHasta}.
        </p>
      </div>

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-[#261915] font-extrabold text-2xl">
            Pedido {pedido.codigo}
          </h1>
          <p className="text-xs text-[#7C6960] font-medium mt-1">
            {pedido.local} · {pedido.ubicacion} · recojo {pedido.hora} del{" "}
            {pedido.fecha}
          </p>
        </div>
        <InsigniaEstado estado={pedido.estado} />
      </div>

      <div className="border-2 border-[#5B9B2E] bg-[#EAF5E1] rounded-2xl p-6">
        <LineaTiempo pasos={pedido.seguimiento} tema="listo" />
      </div>

      <div className="grid grid-cols-12 gap-6 items-start">
        <div className="col-span-5 border-2 border-[#5B9B2E] bg-[#EAF5E1] rounded-2xl p-6 text-center flex flex-col justify-center items-center min-h-70">
          <span className="block uppercase tracking-wider text-[#275317] text-[10px] font-bold mb-1">
            CÓDIGO DE PEDIDO
          </span>
          <span className="block uppercase tracking-wider text-5xl font-extrabold text-[#275317] my-2">
            {pedido.codigo}
          </span>
          <p className="text-xs text-[#275317] font-medium mt-1">
            Dicta este código en el mostrador y paga al recibirlo
          </p>
        </div>

        <div className="col-span-7 border border-[#EFE2DC] bg-white rounded-2xl p-6 text-left flex flex-col justify-between min-h-70">
          <ItemsDelPedido
            items={pedido.items}
            total={pedido.total}
            totalGrande
          />

          <div className="mt-4 border border-[#F3E5AB] bg-[#FFF3D6] rounded-xl p-3.5">
            <p className="text-xs text-[#9C6500] font-medium leading-relaxed">
              Ya no puedes cancelar: el pedido está preparado y esperando en el
              mostrador.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
