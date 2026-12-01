import { useSesion } from "../features/hu1-cuenta/SesionContext.js";

// Nombre corto e iniciales del comensal para las cabeceras.
// Sin sesión de comensal se muestra el usuario de prueba (id 1), que es el carrito que el backend entrega.
export function useNombreUsuario() {
  const { usuarioActual } = useSesion();
  if (usuarioActual && usuarioActual.tipoCuenta === "usuario" && usuarioActual.nombres) {
    const nombre = usuarioActual.nombres.split(" ")[0];
    const inicialApellido = usuarioActual.apellidos ? usuarioActual.apellidos[0] : "";
    return { nombre: nombre, iniciales: (nombre[0] + inicialApellido).toUpperCase() };
  }
  return { nombre: "Mateo", iniciales: "MR" };
}
