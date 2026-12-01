import { Link, useNavigate } from "react-router";
import Layout from "../components/Layout.jsx";
import Franja from "../components/Franja.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import Mensaje from "../components/Mensaje.jsx";
import { useFranjas, useResumen } from "../hooks/usePedidos.js";
import { useUsuarioId } from "../hooks/useUsuarioId.js";
import { dinero } from "../utils/formato.js";

export default function ConfirmarPedido() {
  const { franja, setFranja, confirmar, errorConfirmar } = useCarrito();
  const usuarioId = useUsuarioId();
  // El carrito, las franjas, la fecha y las reglas de hora las entrega el backend
  const { resumen, cargando: cargandoResumen, error: errorResumen } = useResumen(usuarioId);
  const items = resumen ? resumen.items : [];
  const total = resumen ? resumen.total : 0;
  const local = resumen ? resumen.local : "";
  const ubicacion = resumen ? resumen.ubicacion : "";
  const { info, cargando, error } = useFranjas(local, errorConfirmar);
  const navigate = useNavigate();

  function alConfirmar() {
    confirmar().then((resultado) => {
      if (resultado == "ok") {
        navigate("/confirmado");
      } else if (resultado == "fuera_de_horario") {
        navigate("/fuera-de-horario");
      }
    });
  }

  if (cargandoResumen) {
    return (
      <Layout activa="carrito">
        <Mensaje>Cargando tu carrito…</Mensaje>
      </Layout>
    );
  }

  if (errorResumen) {
    return (
      <Layout activa="carrito">
        <Mensaje>Error al cargar tu carrito</Mensaje>
      </Layout>
    );
  }

  if (items.length === 0) {
    return (
      <Layout activa="carrito">
        <div className="max-w-5xl mx-auto px-4 py-10 text-center">
          <h1 className="text-[#261915] text-2xl font-extrabold mb-2">
            Tu carrito está vacío
          </h1>
          <p className="text-[#7C6960] text-sm mb-3">
            Agrega productos desde las cartas de los locales para poder confirmar un pedido.
          </p>
          <Link
            to="/pedidos"
            className="text-[#D6402F] text-sm font-bold hover:underline"
          >
            Ver mis pedidos
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activa="carrito">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center gap-1.5 text-xs text-[#7C6960] mb-3">
          <span className="hover:underline cursor-pointer">Carrito</span>
          <span>›</span>
          <span className="text-[#261915] font-bold">
            Hora de recojo y confirmación
          </span>
        </div>

        <h1 className="text-[#261915] text-3xl font-extrabold tracking-tight mb-1">
          Confirma tu pedido
        </h1>
        <p className="text-[#7C6960] text-sm font-normal mb-5">
          {local} · {ubicacion} · hoy {info ? info.fecha : ""}
        </p>

        <div className="flex gap-5 items-start">
          <div className="bg-white border border-[#EFE2DC] rounded-2xl p-5 w-full shadow-sm flex-1">
            <h2 className="text-[#261915] text-xl font-extrabold text-left mb-3">
              Resumen del pedido
            </h2>

            {items.map((item) => (
              <div key={item.id} className="py-1">
                <div className="flex gap-1 items-baseline">
                  <h3 className="text-[#261915] text-left flex-1 text-sm font-medium">
                    {item.cantidad} × {item.nombre}
                  </h3>
                  <span className="text-right text-sm font-extrabold text-[#261915]">
                    {dinero(item.importe)}
                  </span>
                </div>
                <p className="text-[#7C6960] text-left font-medium text-xs mt-0.5">
                  {item.detalle}
                </p>
              </div>
            ))}

            <hr className="my-4 border-[#EFE2DC]" />

            <div className="py-1">
              <div className="flex gap-1 items-baseline">
                <span className="text-[#7C6960] text-left flex-1 text-xs font-medium">
                  Total a pagar en el mostrador
                </span>
                <span className="text-[#261915] text-right text-2xl font-extrabold">
                  {dinero(total)}
                </span>
              </div>

              <div className="bg-[#FCE8E4] rounded-xl p-4 mt-4">
                <p className="text-[#5C453C] text-xs leading-relaxed font-normal">
                  El pago es en el punto de recojo. Tienes {info ? info.toleranciaMinutos : 15} minutos de
                  tolerancia desde el inicio de tu franja.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EFE2DC] rounded-2xl p-5 w-full shadow-sm flex-1">
            <h2 className="text-[#261915] text-xl font-extrabold text-left mb-1">
              Elige tu hora de recojo
            </h2>
            <p className="text-[#7C6960] text-xs leading-relaxed font-normal mb-4">
              Franjas de 30 minutos · las tachadas están completas o no alcanzan
              el tiempo de preparación{info ? " (" + info.preparacionMinutos + " min)" : ""}.
            </p>

            {cargando && (
              <p className="text-xs text-[#7C6960] font-medium">Cargando franjas…</p>
            )}
            {error && (
              <p className="text-xs text-[#AB3024] font-medium">
                No se pudieron cargar las franjas.
              </p>
            )}
            {info && info.franjas.length === 0 && (
              <p className="text-xs text-[#AB3024] font-medium">
                {local} no está recibiendo pedidos ({info.horario}).
              </p>
            )}
            {info && info.franjas.length > 0 && info.franjas.every((f) => !f.disponible) && (
              <p className="text-xs text-[#AB3024] font-medium mb-3">
                Ya no quedan franjas disponibles hoy en {local} (horario: {info.horario}). Intenta mañana o elige otro local.
              </p>
            )}
            {info && (
              <div className="grid grid-cols-4 gap-2">
                {info.franjas.map((f) => (
                  <Franja
                    key={f.hora}
                    hora={f.hora}
                    disponible={f.disponible}
                    seleccionada={franja === f.hora}
                    onElegir={() => setFranja(f.hora)}
                  />
                ))}
              </div>
            )}

            <div className="my-4">
              <div className="flex items-center justify-between border border-[#EFE2DC] bg-[#FFFBF8] rounded-xl px-4 py-3">
                <span className="text-left text-xs text-[#7C6960] font-medium">
                  Franja elegida
                </span>
                <span className="text-right text-lg font-extrabold text-[#261915]">
                  {franja || "—"} · {info ? info.fecha : ""}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={alConfirmar}
              disabled={!info || !franja}
              className="block w-full bg-[#D6402F] rounded-xl p-3 text-center my-3 shadow-sm hover:bg-[#b83223] transition-colors text-white font-bold text-sm disabled:opacity-60"
            >
              Confirmar pedido · {dinero(total)}
            </button>

            {errorConfirmar && (
              <p className="text-xs text-center text-[#AB3024] font-medium">
                {errorConfirmar}
              </p>
            )}

            <p className="mt-2 text-xs text-center text-[#7C6960] font-normal">
              Podrás cancelar hasta {info ? info.cancelarAntesMinutos : 20} minutos antes de tu franja.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
