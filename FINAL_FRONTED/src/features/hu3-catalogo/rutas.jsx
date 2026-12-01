import Locales from "./pages/Locales.jsx";
import CartaLocal from "./components/CartaLocal.jsx";
import CartaCafeteria from "./pages/CartaCafeteria.jsx";
import CartaSangucheria from "./pages/CartaSangucheria.jsx";
import CartaCafeBiblioteca from "./pages/CartaCafeBiblio.jsx";
import CartaMenuUniversitario from "./pages/CartaMenu.jsx";
import CartaJugueria from "./pages/CartaJugueria.jsx";
import DetalleProducto from "./pages/DetalleProducto.jsx";
import Carrito from "./pages/Carrito.jsx";

// HU-3 — Catálogo y carrito. Estas pantallas traen su propia barra y pie (ver App.jsx).
// Los datos salen de la API: /catalogo/locales, /catalogo/productos/:id y /carrito/:usuarioId.
// "/" y la página 404 son de HU-1, por eso no se repiten aquí.
export const rutasHU3 = [
  { path: "/locales", element: <Locales /> },
  { path: "/locales/:id", element: <CartaLocal /> },
  { path: "/carta-cafeteria", element: <CartaCafeteria /> },
  { path: "/carta-sangucheria", element: <CartaSangucheria /> },
  { path: "/carta-biblioteca", element: <CartaCafeBiblioteca /> },
  { path: "/carta-menu", element: <CartaMenuUniversitario /> },
  { path: "/carta-jugueria", element: <CartaJugueria /> },
  { path: "/producto", element: <DetalleProducto /> },
  { path: "/productos/:id", element: <DetalleProducto /> },
  { path: "/carrito", element: <Carrito /> },
];
