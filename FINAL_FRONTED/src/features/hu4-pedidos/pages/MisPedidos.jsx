import Layout from "../components/Layout.jsx";
import FilaPedido from "../components/FilaPedido.jsx";
import Mensaje from "../components/Mensaje.jsx";
import SinPedidos from "../components/SinPedidos.jsx";
import { usePedidos } from "../hooks/usePedidos.js";

export default function MisPedidos() {
  const { pedidos, cargando, error } = usePedidos();

  if (cargando) {
    return (
      <Layout activa="pedidos">
        <Mensaje>Cargando pedidos…</Mensaje>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout activa="pedidos">
        <Mensaje>Error al cargar tus pedidos</Mensaje>
      </Layout>
    );
  }

  if (pedidos.length === 0) {
    return (
      <Layout activa="pedidos">
        <div className="flex justify-center py-12 px-4 text-center">
          <SinPedidos />
        </div>
      </Layout>
    );
  }

  // Se calculan durante el render a partir de los pedidos
  const enCurso = pedidos.filter(
    (p) => p.estado === "recibido" || p.estado === "preparacion" || p.estado === "listo"
  );
  const historico = pedidos.filter(
    (p) => p.estado !== "recibido" && p.estado !== "preparacion" && p.estado !== "listo"
  );

  return (
    <Layout activa="pedidos" badgePedidos={enCurso.length}>
      <div className="max-w-6xl mx-auto my-6 px-4 space-y-4">
        <div>
          <h1 className="text-[#261915] text-2xl font-extrabold">Mis pedidos</h1>
          <p className="text-[#7C6960] text-sm">
            {enCurso.length} pedidos en curso · {historico.length} en el
            histórico
          </p>
        </div>

        <h2 className="text-[#D6402F] text-xs font-medium my-2">
          EN CURSO · {enCurso.length}
        </h2>
        {enCurso.map((pedido) => (
          <FilaPedido key={pedido.codigo} pedido={pedido} />
        ))}

        <div className="pt-4 pb-1">
          <h2 className="text-[#7C6960] uppercase tracking-wider text-xs font-bold">
            Históricos
          </h2>
        </div>
        {historico.map((pedido) => (
          <FilaPedido key={pedido.codigo} pedido={pedido} />
        ))}

        <div className="flex items-center justify-between mt-6 px-2">
          <p className="text-[#7C6960] text-xs font-medium">
            Mostrando 1 a {pedidos.length} de {pedidos.length}{" "}
            pedidos
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-[#EFE2DC] bg-white text-[#7C6960] text-sm font-semibold hover:bg-[#FAF7F5] transition-colors"
            >
              ‹
            </button>
            <button
              type="button"
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#D6402F] text-white text-sm font-bold shadow-sm"
            >
              1
            </button>
            <button
              type="button"
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-[#EFE2DC] bg-white text-[#261915] text-sm font-semibold hover:bg-[#FAF7F5] transition-colors"
            >
              2
            </button>
            <button
              type="button"
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-[#EFE2DC] bg-white text-[#7C6960] text-sm font-semibold hover:bg-[#FAF7F5] transition-colors"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
