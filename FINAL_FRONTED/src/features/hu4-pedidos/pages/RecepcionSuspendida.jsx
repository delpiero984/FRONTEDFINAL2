import PantallaCentrada from "../components/PantallaCentrada.jsx";

export default function RecepcionSuspendida() {
  return (
    <PantallaCentrada>
      <div className="rounded-xl bg-white max-w-md w-full p-8 shadow-sm">
        <div className="border border-[#FCEAE7] bg-[#FCEAE7] rounded-xl px-4 py-2">
          <p className="text-[#AB3024] text-xs text-left font-medium">
            Cafetería Central suspendió la recepción de pedidos. Guardamos tu
            carrito para cuando reabra.
          </p>
        </div>

        <div className="flex gap-3 w-full my-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="flex-1 h-12 rounded-xl bg-[#f3f3f3] cursor-not-allowed"
            />
          ))}
        </div>

        <div>
          <button
            type="button"
            disabled
            className="my-2 rounded-xl font-semibold bg-[#EFE2DC] text-stone-500 w-full p-4 cursor-not-allowed"
          >
            Confirmar pedido
          </button>
          <button
            type="button"
            className="my-2 rounded-xl font-medium border border-[#D6402F] bg-white text-[#D6402F] hover:bg-[#ecd0cd] w-full p-4 cursor-pointer transition"
          >
            Ver otros locales abiertos
          </button>
        </div>
      </div>
    </PantallaCentrada>
  );
}
