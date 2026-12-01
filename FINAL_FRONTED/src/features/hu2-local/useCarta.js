import { useContext } from "react";
import { useDatos } from "../../hooks/useDatos.js";
import { ESTADOS_LOCAL } from "../../shared/utils/estados.js";
import { CartaContext } from "./CartaContext.js";
import * as api from "./api.js";

// Hook de HU-2: datos del local y acciones sobre su carta.
// Cada acción llama a la API (async/await) y, si el servidor responde bien, actualiza el estado
// con lo que devolvió la API. Así lo que se ve en pantalla es lo que quedó guardado en la base de datos.
export function useCarta() {
  const contexto = useContext(CartaContext);
  if (!contexto) throw new Error("useCarta debe usarse dentro de <CartaProvider>.");
  const { local, setLocal, categorias, setCategorias, productos, setProductos, pedidosEnCurso } = contexto;
  const { mostrarAviso } = useDatos();

  // Ejecuta una llamada a la API. Si sale bien, muestra el aviso de éxito y devuelve el resultado;
  // si falla, muestra el mensaje de error del servidor y devuelve null (la pantalla decide qué hacer).
  async function intentar(llamada, mensajeExito) {
    try {
      const resultado = await llamada();
      mostrarAviso(mensajeExito);
      return resultado ?? true;
    } catch (error) {
      mostrarAviso(error.message, "error");
      return null;
    }
  }

  // Reemplaza un producto de la lista por la versión que devolvió la API (sin mutar el arreglo).
  const reemplazarProducto = (actualizado) =>
    setProductos((lista) => lista.map((p) => (p.id === actualizado.id ? actualizado : p)));

  return {
    local,
    categorias,
    productos,
    pedidosEnCurso,

    actualizarPerfil(perfil) {
      return intentar(async () => {
        const actualizado = await api.actualizarLocal(local.id, perfil);
        setLocal(actualizado);
        return actualizado;
      }, "Guardamos los cambios del perfil.");
    },

    cambiarEstado(estado) {
      return intentar(async () => {
        setLocal(await api.cambiarEstadoLocal(local.id, estado));
      }, `Estado del local: ${ESTADOS_LOCAL[estado].nombre}.`);
    },

    guardarHorario(horario) {
      return intentar(async () => {
        setLocal(await api.guardarHorarioLocal(local.id, horario));
      }, "Guardamos el horario de atención.");
    },

    crearCategoria(nombre) {
      return intentar(async () => {
        const nueva = await api.crearCategoria(local.id, nombre.trim());
        setCategorias((lista) => [...lista, nueva]);
        return nueva;
      }, `Creamos la categoría «${nombre.trim()}».`);
    },

    renombrarCategoria(id, nombre) {
      return intentar(async () => {
        const actualizada = await api.renombrarCategoria(id, nombre.trim());
        setCategorias((lista) => lista.map((c) => (c.id === id ? actualizada : c)));
      }, "Actualizamos el nombre de la categoría.");
    },

    eliminarCategoria(id) {
      return intentar(async () => {
        await api.eliminarCategoria(id);
        setCategorias((lista) => lista.filter((c) => c.id !== id));
      }, "Eliminamos la categoría.");
    },

    crearProducto(producto) {
      return intentar(async () => {
        const nuevo = await api.crearProducto(local.id, producto);
        setProductos((lista) => [...lista, nuevo]);
        return nuevo;
      }, `Agregamos «${producto.nombre}» a tu carta.`);
    },

    actualizarProducto(id, producto) {
      return intentar(async () => {
        const actualizado = await api.actualizarProducto(id, producto);
        reemplazarProducto(actualizado);
        return actualizado;
      }, `Guardamos los cambios de «${producto.nombre}».`);
    },

    // Los pedidos guardan una copia del producto, así que eliminarlo no rompe el historial.
    eliminarProducto(producto) {
      return intentar(async () => {
        await api.eliminarProducto(producto.id);
        setProductos((lista) => lista.filter((p) => p.id !== producto.id));
      }, `Quitamos «${producto.nombre}» de tu carta.`);
    },

    cambiarDisponibilidad(producto, disponibilidad) {
      return intentar(
        async () => reemplazarProducto(await api.cambiarDisponibilidad(producto.id, disponibilidad)),
        disponibilidad === "agotado"
          ? `«${producto.nombre}» quedó marcado como agotado. Se muestra atenuado en la carta del comensal.`
          : `«${producto.nombre}» vuelve a estar disponible.`
      );
    },

    restablecerAgotados() {
      return intentar(async () => {
        setProductos(await api.restablecerAgotados(local.id));
      }, "Todos los productos vuelven a estar disponibles.");
    },

    // Crea un grupo nuevo (sin id) o reemplaza uno existente (con id).
    guardarGrupo(productoId, grupo) {
      const { id, ...datosGrupo } = grupo;
      return intentar(async () => {
        const guardado = id ? await api.actualizarGrupo(id, datosGrupo) : await api.crearGrupo(productoId, datosGrupo);
        setProductos((lista) =>
          lista.map((p) => {
            if (p.id !== productoId) return p;
            const gruposOpciones = id
              ? p.gruposOpciones.map((g) => (g.id === id ? guardado : g))
              : [...p.gruposOpciones, guardado];
            return { ...p, gruposOpciones };
          })
        );
        return guardado;
      }, `Guardamos el grupo «${grupo.nombre}».`);
    },

    eliminarGrupo(productoId, grupo) {
      return intentar(async () => {
        await api.eliminarGrupo(grupo.id);
        setProductos((lista) =>
          lista.map((p) =>
            p.id === productoId ? { ...p, gruposOpciones: p.gruposOpciones.filter((g) => g.id !== grupo.id) } : p
          )
        );
      }, `Eliminamos el grupo «${grupo.nombre}».`);
    },
  };
}
