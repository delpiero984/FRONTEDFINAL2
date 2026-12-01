import ConfirmarPedido from "./pages/ConfirmarPedido.jsx";
import PedidoConfirmado from "./pages/PedidoConfirmado.jsx";
import MisPedidos from "./pages/MisPedidos.jsx";
import DetallePedido from "./pages/DetallePedido.jsx";
import FueraHorario from "./pages/FueraHorario.jsx";
import RecepcionSuspendida from "./pages/RecepcionSuspendida.jsx";
import NoEncontrado from "./pages/NoEncontrado.jsx";
import PantallaCentrada from "./components/PantallaCentrada.jsx";
import SinPedidos from "./components/SinPedidos.jsx";

// HU-4 — Pedidos. Estas pantallas traen su propia barra y pie, por eso se muestran sin
// LayoutComensal (ver App.jsx). El código de HU-4 navega a /confirmado, /pedidos y
// /pedido (el código elegido se guarda en el Context), así que esas rutas se conservan; /confirmar-pedido y /mis-pedidos son
// las del esqueleto del grupo.
export const rutasHU4 = [
  { path: "/confirmar-pedido", element: <ConfirmarPedido /> },
  { path: "/confirmado", element: <PedidoConfirmado /> },
  { path: "/mis-pedidos", element: <MisPedidos /> },
  { path: "/pedidos", element: <MisPedidos /> },
  { path: "/pedido", element: <DetallePedido /> },
  { path: "/fuera-de-horario", element: <FueraHorario /> },
  { path: "/recepcion-suspendida", element: <RecepcionSuspendida /> },
  {
    path: "/sin-pedidos",
    element: (
      <PantallaCentrada>
        <SinPedidos />
      </PantallaCentrada>
    ),
  },
  { path: "/no-encontrado", element: <NoEncontrado /> },
];
