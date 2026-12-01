import Layout from "../components/Layout.jsx";
import Mensaje from "../components/Mensaje.jsx";
import DetalleEnPreparacion from "../components/DetalleEnPreparacion.jsx";
import DetalleListo from "../components/DetalleListo.jsx";
import DetalleRechazado from "../components/DetalleRechazado.jsx";
import { usePedido } from "../hooks/usePedidos.js";
import { useCarrito } from "../context/CarritoContext.jsx";

export default function DetallePedido() {
  const { codigoElegido } = useCarrito();
  const { pedido, setPedido, cargando, error } = usePedido(codigoElegido);

  if (cargando) {
    return (
      <Layout badgePedidos={2}>
        <Mensaje>Cargando pedido…</Mensaje>
      </Layout>
    );
  }

  if (error || !pedido) {
    return (
      <Layout badgePedidos={2}>
        <Mensaje>Error al cargar el pedido</Mensaje>
      </Layout>
    );
  }

  if (pedido.estado === "rechazado" || pedido.estado === "no_recogido") {
    return <DetalleRechazado pedido={pedido} />;
  }

  return (
    <Layout badgePedidos={2}>
      {pedido.estado === "recibido" || pedido.estado === "preparacion" || pedido.estado === "cancelado" ? (
        <DetalleEnPreparacion pedido={pedido} onActualizar={setPedido} />
      ) : (
        <DetalleListo pedido={pedido} />
      )}
    </Layout>
  );
}
