import { Link } from "react-router";
import Layout from "../components/Layout.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { dinero } from "../utils/formato.js";

export default function PedidoConfirmado() {
  const { pedidoConfirmado, setCodigoElegido } = useCarrito();

  if (!pedidoConfirmado) {
    return (
      <Layout badgePedidos={2}>
        <div className="max-w-5xl mx-auto px-4 py-10 text-center">
          <h1 className="text-[#261915] text-2xl font-extrabold mb-2">
            Todavía no confirmaste ningún pedido
          </h1>
          <Link
            to="/confirmar-pedido"
            className="text-[#D6402F] text-sm font-bold hover:underline"
          >
            Ir a confirmar mi pedido
          </Link>
        </div>
      </Layout>
    );
  }

  const datos = [
    { etiqueta: "HORA DE RECOJO", valor: pedidoConfirmado.hora },
    { etiqueta: "FECHA", valor: pedidoConfirmado.fecha },
    { etiqueta: "LOCAL", valor: pedidoConfirmado.local },
    { etiqueta: "TOTAL A PAGAR", valor: dinero(pedidoConfirmado.total) },
  ];

  return (
    <Layout badgePedidos={3}>
      <div className="mt-6 pb-24">
        <div className="max-w-5xl mx-auto space-y-6 px-4">
          <div className="max-w-4xl mx-auto border border-[#D0E2C2] bg-[#EAF3E4] rounded-2xl">
            <p className="font-medium text-[#275317] text-sm text-center px-6 py-3">
              ✓ Pedido confirmado. {pedidoConfirmado.local} ya lo recibió en su
              bandeja del día.
            </p>
          </div>

          <div className="flex justify-center pt-2">
            <div className="w-12 h-12 bg-[#E2F0D8] text-[#275317] rounded-full flex items-center justify-center font-bold text-xl">
              ✓
            </div>
          </div>

          <div className="text-center space-y-2">
            <h1 className="text-[#261915] font-extrabold text-3xl">
              Pedido confirmado
            </h1>
            <p className="text-[#7C6960] font-medium text-xs">
              Dicta este código en el mostrador de {pedidoConfirmado.local} para
              recoger y pagar.
            </p>
          </div>

          <div className="max-w-md mx-auto border border-[#E1786E] bg-[#FCEBE8] rounded-2xl py-6 px-10 text-center">
            <span className="block uppercase tracking-wider text-[#AE3328] text-xs font-bold mb-1">
              CÓDIGO DE PEDIDO
            </span>
            <span className="block uppercase tracking-wider text-5xl font-extrabold text-[#AE3328]">
              {pedidoConfirmado.codigo}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 items-center justify-center pt-2">
            {datos.map((dato) => (
              <div
                key={dato.etiqueta}
                className="border border-[#EFE2DC] bg-white rounded-2xl px-6 py-4 text-center min-w-15"
              >
                <span className="block tracking-wider uppercase text-[#7C6960] text-[10px] font-semibold mb-1">
                  {dato.etiqueta}
                </span>
                <span className="block text-[#261915] text-lg font-bold">
                  {dato.valor}
                </span>
              </div>
            ))}
          </div>

          <div className="max-w-2xl mx-auto border border-[#F3D7D3] bg-[#FAF0ED] px-6 py-4 rounded-2xl">
            <p className="text-center text-[#7C6960] font-medium text-xs leading-relaxed">
              Ubicación de recojo: {pedidoConfirmado.ubicacion}, mostrador principal. El
              pago se realiza en el punto de recojo; la plataforma no cobra en
              línea.
            </p>
          </div>

          <div className="flex gap-4 justify-center items-center pt-2">
            <Link
              to="/pedido"
              onClick={() => setCodigoElegido(pedidoConfirmado.codigo)}
              className="bg-[#D6402F] text-white text-sm font-semibold px-6 py-3.5 rounded-xl hover:bg-[#b83223] transition-colors"
            >
              Ver avance del pedido
            </Link>
            <Link
              to="/locales"
              className="border border-[#EFE2DC] bg-white text-[#261915] text-sm font-semibold px-6 py-3.5 rounded-xl hover:bg-[#f7f2ef] transition-colors"
            >
              Volver a los locales
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
