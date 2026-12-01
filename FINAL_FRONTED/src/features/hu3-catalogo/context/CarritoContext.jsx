import { useEffect, useRef, useState } from "react";
import { CarritoContext } from "./useCarrito.js";
import { useSesion } from "../../hu1-cuenta/SesionContext.js";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function consultarAPI(ruta, metodo = "GET", datos) {
  const respuesta = await fetch(API + ruta, {
    method: metodo,
    ...(datos !== undefined ? {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    } : {}),
  });
  const resultado = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const error = new Error(resultado?.message || `Error HTTP ${respuesta.status}`);
    error.status = respuesta.status;
    error.datos = resultado;
    throw error;
  }
  if (resultado === null) throw new Error("El servidor no devolvió datos válidos");
  return resultado;
}

function rutaDelLocal(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0 ? `/locales/${id}` : "/locales";
}


export function CarritoProvider({ children }) {
  // El carrito es del comensal que inició sesión (HU-1). Sin sesión se usa el usuario 1 de prueba.
  const sesion = useSesion();
  const cuenta = sesion?.usuarioActual;
  const usuarioId = cuenta?.tipoCuenta === "usuario" && cuenta.id ? cuenta.id : 1;
  const rutaCarrito = `/carrito/${usuarioId}`;
  const [items, setItems] = useState([]);
  const [local, setLocal] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const bloqueo = useRef(false);
  const consulta = useRef(0);

  async function cargarCarrito() {
    const numero = ++consulta.current;
    try {
      const carrito = await consultarAPI(rutaCarrito);
      if (numero !== consulta.current) return;
      const lista = (carrito?.detalles || []).map(detalle => {
        const producto = detalle.producto;
        const opciones = detalle.opciones.map(seleccion => seleccion.opcion);
        const precioBase = Number(producto.precio);
        const precioUnitario = Number(detalle.precioUnitario);
        // El GET no incluye el grupo de cada opción. El total de extras sí es exacto.
        return {
          id: detalle.id,
          productoId: producto.id,
          local: carrito.local?.nombre || "",
          nombre: producto.nombre,
          imagen: producto.imagen,
          categoria: producto.categoria,
          disponible: producto.disponible,
          precioBase,
          precioExtras: Math.round((precioUnitario - precioBase) * 100) / 100,
          subtotal: Number(detalle.subtotal),
          detalle: opciones.map(opcion => opcion.nombre).join(" · "),
          nota: detalle.nota || "",
          cantidad: detalle.cantidad,
        };
      });
      setItems(lista);
      setLocal(carrito?.local || null);
      setSubtotal(Number(carrito?.subtotal || 0));
      setError("");
    } catch (e) {
      if (numero === consulta.current) setError(e.message);
      throw e;
    } finally {
      if (numero === consulta.current) setCargando(false);
    }
  }

  useEffect(() => {
    cargarCarrito().catch(() => {});
    function actualizarAlVolver() {
      if (!bloqueo.current) cargarCarrito().catch(() => {});
    }
    window.addEventListener("focus", actualizarAlVolver);
    return () => {
      consulta.current++;
      window.removeEventListener("focus", actualizarAlVolver);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuarioId]);

  async function operar(accion) {
    if (bloqueo.current) return false;
    bloqueo.current = true;
    setOcupado(true);
    setError("");
    try {
      await accion();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      bloqueo.current = false;
      setOcupado(false);
    }
  }

  async function actualizarTrasCambio() {
    try {
      await cargarCarrito();
    } catch {
      throw new Error("El cambio se guardó, pero no se pudo actualizar el carrito. Recarga antes de repetir la operación.");
    }
  }

  async function agregar(nuevo, cambiarLocal = false, reemplazarDetalleId) {
    let requiereConfirmacion = false;
    const ok = await operar(async function() {
      try {
        await consultarAPI(rutaCarrito, "POST", {
          productoId: nuevo.productoId,
          cantidad: nuevo.cantidad,
          nota: nuevo.nota,
          opciones: nuevo.opciones,
          cambiarLocal,
          reemplazarDetalleId,
        });
      } catch (e) {
        if (e.status === 409 && e.message === "El carrito contiene productos de otro local" && !cambiarLocal && reemplazarDetalleId === undefined) {
          requiereConfirmacion = true;
          return;
        }
        throw e;
      }
      await actualizarTrasCambio();
    });
    if (requiereConfirmacion) return "confirmar";
    return ok ? "ok" : "error";
  }

  function cambiarCantidad(id, cambio) {
    const item = items.find(item => item.id === id);
    if (!item || item.cantidad + cambio < 1) return Promise.resolve(false);
    return operar(async function() {
      await consultarAPI(`${rutaCarrito}/${id}`, "PUT", { cantidad: item.cantidad + cambio });
      await actualizarTrasCambio();
    });
  }

  function quitar(id) {
    return operar(async function() {
      await consultarAPI(`${rutaCarrito}/${id}`, "DELETE");
      await actualizarTrasCambio();
    });
  }

  function vaciar() {
    return operar(async function() {
      await consultarAPI(rutaCarrito, "DELETE");
      await actualizarTrasCambio();
    });
  }

  async function validar() {
    let agotados = false;
    const ok = await operar(async function() {
      try {
        await consultarAPI(`${rutaCarrito}/validar`, "POST");
      } catch (e) {
        if (e.status === 409 && Array.isArray(e.datos?.productos)) {
          agotados = true;
        } else {
          await cargarCarrito().catch(() => {});
          throw e;
        }
      }
      await cargarCarrito();
    });
    return ok ? (agotados ? "agotados" : "ok") : "error";
  }

  return (
    <CarritoContext.Provider value={{ items, local, subtotal, cargando, ocupado, error, cargarCarrito, agregar, cambiarCantidad, quitar, vaciar, validar, consultarAPI, rutaDelLocal }}>
      {children}
    </CarritoContext.Provider>
  );
}
