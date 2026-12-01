// Llamadas de HU-2 a la API REST (Express). Es el ÚNICO archivo de HU-2 que usa fetch.
// La dirección de la API sale de la variable de entorno VITE_API_URL (archivo .env), sin "/" al final:
//   local:      VITE_API_URL=http://localhost:5000
//   producción: VITE_API_URL=https://campus-pide-api.onrender.com
import { API as API_URL } from "../../services/api.js";

// Hace la petición y devuelve el JSON de la respuesta. Si la API responde con error,
// lanza un Error con el mensaje que mandó el servidor (por ejemplo "Ya existe una categoría con ese nombre.").
async function pedir(ruta, metodo = "GET", cuerpo) {
  const opciones = { method: metodo };
  if (cuerpo !== undefined) {
    opciones.headers = { "Content-Type": "application/json" };
    opciones.body = JSON.stringify(cuerpo);
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, opciones);
  } catch {
    // fetch solo falla así cuando no hay conexión con el servidor (apagado, sin internet o bloqueado por CORS).
    throw new Error("No hay conexión con el servidor. Inténtalo de nuevo en unos segundos.");
  }

  if (respuesta.status === 204) return null; // 204 No Content: DELETE correcto, sin cuerpo
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(datos.error ?? `Error ${respuesta.status}`);
  return datos;
}

// Local: perfil, estado y horario
export const obtenerLocal = (id) => pedir(`/locales/${id}`);
export const actualizarLocal = (id, perfil) => pedir(`/locales/${id}`, "PUT", perfil);
export const cambiarEstadoLocal = (id, estado) => pedir(`/locales/${id}/estado`, "PATCH", { estado });
export const guardarHorarioLocal = (id, horario) => pedir(`/locales/${id}/horario`, "PUT", { horario });

// Categorías
export const listarCategorias = (localId) => pedir(`/locales/${localId}/categorias`);
export const crearCategoria = (localId, nombre) => pedir(`/locales/${localId}/categorias`, "POST", { nombre });
export const renombrarCategoria = (id, nombre) => pedir(`/categorias/${id}`, "PUT", { nombre });
export const eliminarCategoria = (id) => pedir(`/categorias/${id}`, "DELETE");

// Productos
export const listarProductos = (localId) => pedir(`/locales/${localId}/productos`);
export const crearProducto = (localId, producto) => pedir(`/locales/${localId}/productos`, "POST", producto);
export const actualizarProducto = (id, producto) => pedir(`/productos/${id}`, "PUT", producto);
export const eliminarProducto = (id) => pedir(`/productos/${id}`, "DELETE");
export const cambiarDisponibilidad = (id, disponibilidad) =>
  pedir(`/productos/${id}/disponibilidad`, "PATCH", { disponibilidad });
export const restablecerAgotados = (localId) => pedir(`/locales/${localId}/agotados`, "PATCH");

// Grupos de opciones
export const crearGrupo = (productoId, grupo) => pedir(`/productos/${productoId}/grupos`, "POST", grupo);
export const actualizarGrupo = (id, grupo) => pedir(`/grupos/${id}`, "PUT", grupo);
export const eliminarGrupo = (id) => pedir(`/grupos/${id}`, "DELETE");
