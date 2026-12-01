import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useSesion } from "../hu1-cuenta/SesionContext.js";
import { CartaContext } from "./CartaContext.js";
import * as api from "./api.js";
import { contarEnCurso } from "../hu5-bandeja/api.js";

// Carga de la API los datos del local que inició sesión y los comparte con todo el panel del local
// (cabecera, menú lateral y las 7 pantallas de HU-2). Envuelve a LayoutLocal en App.jsx.
export function CartaProvider({ children }) {
  const { usuarioActual } = useSesion();
  // Solo una cuenta de tipo "local" puede entrar al panel. El id viene del login de HU-1.
  const localId = usuarioActual?.tipoCuenta === "local" ? usuarioActual.id : null;

  const [local, setLocal] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [pedidosEnCurso, setPedidosEnCurso] = useState(0); // HU-5: contador de la bandeja
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0); // al cambiar, el efecto vuelve a pedir los datos

  // Efecto: pedir los datos a la API al entrar al panel (y otra vez si se pulsa "Reintentar").
  useEffect(() => {
    if (!localId) return;
    async function cargar() {
      try {
        // Las 3 peticiones salen a la vez; Promise.all espera a que terminen todas.
        const [datosLocal, datosCategorias, datosProductos] = await Promise.all([
          api.obtenerLocal(localId),
          api.listarCategorias(localId),
          api.listarProductos(localId),
        ]);
        setLocal(datosLocal);
        setCategorias(datosCategorias);
        setProductos(datosProductos);
        setError(null);
        // El contador de pedidos en curso es secundario: si falla, el panel igual se abre.
        contarEnCurso(localId).then((r) => setPedidosEnCurso(r.cantidad)).catch(() => {});
      } catch (e) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [localId, intento]);

  function reintentar() {
    setCargando(true);
    setIntento((n) => n + 1);
  }

  if (!localId) {
    return (
      <div className="pantalla-carga">
        <p>Inicia sesión con la cuenta de tu local para entrar al panel.</p>
        <Link to="/login" className="boton boton--primario">
          Iniciar sesión
        </Link>
      </div>
    );
  }
  if (cargando) return <p className="pantalla-carga">Cargando tu local…</p>;
  if (error) {
    return (
      <div className="pantalla-carga">
        <p>No pudimos cargar los datos de tu local.</p>
        <p className="texto-tenue">{error}</p>
        <button type="button" className="boton boton--primario" onClick={reintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  const valor = { local, setLocal, categorias, setCategorias, productos, setProductos, pedidosEnCurso };
  return <CartaContext.Provider value={valor}>{children}</CartaContext.Provider>;
}
