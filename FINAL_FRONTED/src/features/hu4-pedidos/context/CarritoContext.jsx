import { createContext, useContext, useState } from "react";
import { API } from "../data/api.js";
import { useUsuarioId } from "../hooks/useUsuarioId.js";
import { useCarrito as useCarritoHU3 } from "../../hu3-catalogo/context/useCarrito.js";

const CarritoContext = createContext(null);

export function CarritoProvider({ children }) {
  const usuarioId = useUsuarioId();
  const carritoHU3 = useCarritoHU3();
  const [franja, setFranja] = useState("");
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null);
  const [errorConfirmar, setErrorConfirmar] = useState("");
  // Código del pedido que el usuario eligió ver (se guarda aquí, no en la URL)
  const [codigoElegido, setCodigoElegido] = useState(null);

  // POST /pedidos: el servidor toma el carrito del usuario (historia 3), valida y crea el pedido.
  // Calcula el código, la hora, los importes y el total.
  function confirmar() {
    setErrorConfirmar("");

    return fetch(API + "/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuarioId: usuarioId, franja: franja }),
    })
      .then((res) => res.json())
      .then((datos) => {
        if (datos.message) {
          setErrorConfirmar(datos.message);
          return datos.tipo; // "fuera_de_horario" o nada
        }
        setPedidoConfirmado(datos);
        // El servidor vació el carrito: se vuelve a pedir el de HU-3 para que no muestre productos viejos.
        carritoHU3.cargarCarrito().catch(() => {});
        return "ok";
      })
      .catch(() => {
        setErrorConfirmar("No se pudo conectar con el servidor");
      });
  }

  return (
    <CarritoContext.Provider
      value={{ franja, setFranja, pedidoConfirmado, confirmar, errorConfirmar, codigoElegido, setCodigoElegido }}
    >
      {children}
    </CarritoContext.Provider>
  );
}

export const useCarrito = () => useContext(CarritoContext);
