// Llamadas de HU-5 (bandeja del local) a la API REST. Es el ÚNICO archivo de HU-5 que usa fetch.
// La dirección sale de VITE_API_URL (services/api.js). Todas las rutas llevan el id del local: /bandeja/:localId/...
//
// Para probar con los pedidos de ejemplo (15/09/2026) se pueden fijar en el .env:
//   VITE_FECHA_DEMO=15/09/2026   → la bandeja y el resumen abren ese día
//   VITE_HORA_DEMO=11:24         → la API calcula "faltan" y los vencidos con esa hora
// Sin esas variables se usa el día y la hora reales.
import { API } from "../../services/api.js";

const FECHA_DEMO = import.meta.env.VITE_FECHA_DEMO || "";
const HORA_DEMO = import.meta.env.VITE_HORA_DEMO || "";

// { a: 1, b: undefined } -> "?a=1" (se omiten los valores vacíos)
function consulta(valores) {
  const params = new URLSearchParams();
  Object.entries(valores).forEach(([clave, valor]) => {
    if (valor) params.set(clave, valor);
  });
  const texto = params.toString();
  return texto ? `?${texto}` : "";
}

// Hace la petición y devuelve el JSON. fetch no rechaza con un 404 o un 409, así que se revisa respuesta.ok
// y se lanza un Error con el mensaje que mandó el servidor.
async function pedir(ruta, metodo = "GET", cuerpo) {
  const opciones = { method: metodo };
  if (cuerpo !== undefined) {
    opciones.headers = { "Content-Type": "application/json" };
    opciones.body = JSON.stringify(cuerpo);
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API}${ruta}`, opciones);
  } catch {
    throw new Error("No hay conexión con el servidor. Inténtalo de nuevo en unos segundos.");
  }

  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(datos.message ?? datos.error ?? `Error ${respuesta.status}`);
  return datos;
}

const accion = (localId, codigo, nombre) =>
  pedir(`/bandeja/${localId}/pedidos/${codigo}/${nombre}${consulta({ ahora: HORA_DEMO })}`, "PATCH");

// Bandeja del día: { local, fecha, hora, pedidos, vencidos }
export const cargarBandeja = (localId) =>
  pedir(`/bandeja/${localId}${consulta({ fecha: FECHA_DEMO, ahora: HORA_DEMO })}`);

export const avanzarPedido = (localId, codigo) => accion(localId, codigo, "avanzar");
export const retrocederPedido = (localId, codigo) => accion(localId, codigo, "retroceder");
export const entregarPedido = (localId, codigo) => accion(localId, codigo, "entregar");
export const marcarNoRecogido = (localId, codigo) => accion(localId, codigo, "no-recogido");

export const rechazarPedido = (localId, codigo, { motivo, detalle }) =>
  pedir(`/bandeja/${localId}/pedidos/${codigo}/rechazar${consulta({ ahora: HORA_DEMO })}`, "POST", { motivo, detalle });

// Resumen del día: { local, fecha, fechas, resumen, filas }. Sin fecha, la API elige la de trabajo.
export const obtenerResumen = (localId, fecha) =>
  pedir(`/bandeja/${localId}/resumen${consulta({ fecha: fecha || FECHA_DEMO })}`);

// Cantidad de pedidos en curso (contador del menú lateral)
export const contarEnCurso = (localId) =>
  pedir(`/bandeja/${localId}/en-curso${consulta({ fecha: FECHA_DEMO })}`);
