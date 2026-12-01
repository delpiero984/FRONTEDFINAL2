import { useSesion } from "../../hu1-cuenta/SesionContext.js";

// Id del comensal que inició sesión (igual que HU-3: una cuenta de local no tiene carrito ni pedidos).
// Sin sesión de comensal usa el usuario 1 de prueba.
export function useUsuarioId() {
  const { usuarioActual } = useSesion();
  if (usuarioActual && usuarioActual.tipoCuenta === "usuario" && usuarioActual.id) {
    return usuarioActual.id;
  }
  return 1;
}
