import { BrowserRouter, Route, Routes } from "react-router";
import { DatosProvider } from "./context/DatosProvider.jsx";
import LayoutLocal from "./layouts/LayoutLocal.jsx";
import NoEncontrado from "./shared/components/NoEncontrado.jsx";
import { SesionProvider } from "./features/hu1-cuenta/SesionHU1.jsx";
import { CartaProvider } from "./features/hu2-local/CartaProvider.jsx";
import { CarritoProvider as CarritoProviderHU3 } from "./features/hu3-catalogo/context/CarritoContext.jsx";
import { CarritoProvider as CarritoProviderHU4 } from "./features/hu4-pedidos/context/CarritoContext.jsx";
import { rutasHU1 } from "./features/hu1-cuenta/rutas.jsx";
import { rutasHU2 } from "./features/hu2-local/rutas.jsx";
import { rutasHU3 } from "./features/hu3-catalogo/rutas.jsx";
import { rutasHU4 } from "./features/hu4-pedidos/rutas.jsx";
import { rutasHU5 } from "./features/hu5-bandeja/rutas.jsx";

// Convierte la lista de rutas de una HU en elementos <Route>.
const pintarRutas = (rutas) => rutas.map((r) => <Route key={r.path} path={r.path} element={r.element} />);

// Cada HU declara sus rutas en features/huX/rutas.jsx; aquí solo se agrupan.
// UNIÓN: las pantallas de HU-1, HU-3 y HU-4 ya traen su propia barra y pie, así que se muestran
// sin LayoutComensal (si no, se verían dos cabeceras). Los Provider de cada HU envuelven las rutas.
export default function App() {
  return (
    <BrowserRouter>
      <DatosProvider>
        <SesionProvider>
          <CarritoProviderHU3>
            <CarritoProviderHU4>
              <Routes>
                {/* Visitante y comensal: pantallas con su propia barra y pie */}
                {pintarRutas(rutasHU1)}
                {pintarRutas(rutasHU3)}
                {pintarRutas(rutasHU4)}

                {pintarRutas(rutasHU5)}

                {/* Local */}
                <Route
                  element={
                    <CartaProvider>
                      <LayoutLocal />
                    </CartaProvider>
                  }
                >
                  {pintarRutas(rutasHU2)}
                  <Route path="/local/*" element={<NoEncontrado />} />
                </Route>
              </Routes>
            </CarritoProviderHU4>
          </CarritoProviderHU3>
        </SesionProvider>
      </DatosProvider>
    </BrowserRouter>
  );
}
