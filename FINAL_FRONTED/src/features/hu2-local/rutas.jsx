import { Navigate } from "react-router";
import PerfilLocal from "./pages/PerfilLocal.jsx";
import EditarPerfil from "./pages/EditarPerfil.jsx";
import Horario from "./pages/Horario.jsx";
import MiCarta from "./pages/MiCarta.jsx";
import ProductoForm from "./pages/ProductoForm.jsx";
import Opciones from "./pages/Opciones.jsx";
import Disponibilidad from "./pages/Disponibilidad.jsx";

// HU-2 — Local y carta (mockups 2.1 a 2.6). Se muestran dentro de LayoutLocal.
export const rutasHU2 = [
  { path: "/local", element: <Navigate to="/local/carta" replace /> },
  { path: "/local/perfil", element: <PerfilLocal /> },
  { path: "/local/perfil/editar", element: <EditarPerfil /> },
  { path: "/local/horario", element: <Horario /> },
  { path: "/local/carta", element: <MiCarta /> },
  { path: "/local/carta/productos/nuevo", element: <ProductoForm /> },
  { path: "/local/carta/productos/:id", element: <ProductoForm /> },
  { path: "/local/opciones", element: <Opciones /> },
  { path: "/local/opciones/:productoId", element: <Opciones /> },
  { path: "/local/disponibilidad", element: <Disponibilidad /> },
];
