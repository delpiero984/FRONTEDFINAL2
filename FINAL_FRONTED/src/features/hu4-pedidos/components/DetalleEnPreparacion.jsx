import { useState } from "react";
import { Link } from "react-router";
import InsigniaEstado from "./InsigniaEstado.jsx";
import LineaTiempo from "./LineaTiempo.jsx";
import ItemsDelPedido from "./ItemsDelPedido.jsx";
import ModalCancelar from "./ModalCancelar.jsx";
import { API } from "../data/api.js";
import { useUsuarioId } from "../hooks/useUsuarioId.js";

export default function DetalleEnPreparacion({ pedido, onActualizar }) {
  const usuarioId = useUsuarioId();
  const [confirmando, setConfirmando] = useState(false);
  const [errorCancelar, setErrorCancelar] = useState("");
  // Si el backend ya canceló el pedido, su estado llega como "cancelado"
  const cancelado = pedido.estado === "cancelado";

  function cancelarPedido() {
    setErrorCancelar("");

    fetch(API + "/pedidos/" + pedido.codigo + "/cancelar", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuarioId: usuarioId }),
    })
      .then((res) => res.json())
      .then((datos) => {
        if (datos.message) {
          setErrorCancelar(datos.message);
        } else {
          onActualizar(datos); // el servidor devuelve el pedido ya cancelado
        }
      })
      .catch(() => setErrorCancelar("No se pudo conectar con el servidor"))
      .finally(() => setConfirmando(false));
  }

  return (
    <div className="max-w-5xl mx-auto my-6 px-4 space-y-6">
      <p className="text-xs text-[#7C6960] font-medium">
        <Link to="/pedidos" className="hover:underline">
          Mis pedidos
        </Link>{" "}
        <span className="mx-1">›</span>{" "}
        <strong className="text-[#261915]">{pedido.codigo}</strong>
      </p>

      {errorCancelar && (
        <div className="border border-[#FFE0B2] bg-[#FFF3E0] rounded-2xl py-3 px-6 text-center">
          <p className="text-xs font-medium text-[#a77422]">{errorCancelar}</p>
        </div>
      )}

      {cancelado && (
        <div className="border border-[#FCEAE7] bg-[#FCEAE7] rounded-2xl py-3 px-6 text-center">
          <p className="text-xs font-medium text-[#AB3024]">
            Pedido cancelado. No se realizó ningún cobro. El pago siempre ocurre
            en el punto de recojo.
          </p>
        </div>
      )}

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-[#261915] font-extrabold text-2xl">
            Pedido {pedido.codigo}
          </h1>
          <p className="text-xs text-[#7C6960] font-medium mt-1">
            {pedido.local} · recojo {pedido.hora} del {pedido.fecha} · recibido a
            las {pedido.recibido}
          </p>
        </div>
        {!cancelado && <InsigniaEstado estado={pedido.estado} />}
      </div>

      <div className="border border-[#EFE2DC] bg-white rounded-2xl p-6">
        <LineaTiempo pasos={pedido.seguimiento} tema="preparacion" />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-4 space-y-4">
          <div className="border border-[#E1786E] bg-[#FCEBE8] rounded-2xl py-6 px-4 text-center">
            <span className="block uppercase tracking-wider text-[#AE3328] text-[10px] font-bold mb-1">
              CÓDIGO DE PEDIDO
            </span>
            <span className="block uppercase tracking-wider text-4xl font-extrabold text-[#AE3328]">
              {pedido.codigo}
            </span>
            <p className="text-[11px] text-[#AE3328] font-medium mt-3">
              Dicta el código en el mostrador
            </p>
          </div>

          <div className="border border-[#EFE2DC] bg-white rounded-2xl p-4">
            <p className="text-xs text-[#7C6960] leading-relaxed">
              Recojo en {pedido.ubicacion}, mostrador principal. Tolerancia de 15
              minutos desde tu franja.
            </p>
          </div>
        </div>

        <div className="col-span-8 border border-[#EFE2DC] bg-white rounded-2xl p-6 flex flex-col justify-between">
          <ItemsDelPedido items={pedido.items} total={pedido.total} />

          {!cancelado && (
            <div className="pt-4 border-t border-[#EFE2DC] flex items-center gap-4 mt-4">
              <button
                type="button"
                onClick={() => setConfirmando(true)}
                className="border border-[#D6402F] text-[#D6402F] hover:bg-[#FDF0ED] text-xs font-bold px-4 py-2 rounded-xl transition-colors whitespace-nowrap"
              >
                Cancelar pedido
              </button>
              <span className="text-[11px] text-[#7C6960]">
                Puedes cancelar hasta 20 minutos antes de tu franja. Faltan{" "}
                {pedido.faltanMinutos} minutos.
              </span>
            </div>
          )}
        </div>
      </div>

      {confirmando && (
        <ModalCancelar
          pedido={pedido}
          onMantener={() => setConfirmando(false)}
          onCancelar={cancelarPedido}
        />
      )}
    </div>
  );
}
