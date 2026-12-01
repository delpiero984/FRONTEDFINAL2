import { dinero } from "../utils/formato.js";

export default function ItemsDelPedido({ items, total, totalGrande = false }) {
  return (
    <div>
      <h2 className="text-[#261915] font-extrabold text-base mb-4">
        Ítems del pedido
      </h2>

      <div className="space-y-3 border-b border-[#EFE2DC] pb-4">
        {items.map((item) => (
          <div
            key={item.nombre}
            className="flex justify-between items-start text-xs"
          >
            <div>
              <span className="font-bold text-[#261915]">
                {item.cantidad} × {item.nombre}
              </span>
              {item.detalle && (
                <span className="text-[#7C6960]"> · {item.detalle}</span>
              )}
            </div>
            <span className="font-bold text-[#261915]">
              {dinero(item.importe)}
            </span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-4">
        <span className="text-xs text-[#7C6960] font-medium">
          Total a pagar en el mostrador
        </span>
        <span
          className={`font-extrabold text-[#261915] ${
            totalGrande ? "text-2xl" : "text-xl"
          }`}
        >
          {dinero(total)}
        </span>
      </div>
    </div>
  );
}
