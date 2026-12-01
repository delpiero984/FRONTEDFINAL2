import { useNavigate } from "react-router";
import { useCarrito } from "../context/useCarrito.js";

// Botón "Carrito" del encabezado: muestra cuántos items hay y lleva a /carrito
export default function BotonCarrito() {
  const navigate = useNavigate();
  const { items } = useCarrito();

  return (
    <button
      type="button"
      onClick={() => navigate("/carrito")}
      className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#D6402F] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#AB3024]"
    >
      Carrito
      <span
        className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#D6402F]"
      >
        {items.reduce((total, item) => total + item.cantidad, 0)}
      </span>
    </button>
  );
}

