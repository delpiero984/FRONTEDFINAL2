import { Link } from "react-router";

const ACTIVO =
  "py-3 text-[#D6402F] border-b-2 border-[#D6402F] flex items-center gap-1.5";
const INACTIVO = "py-3 hover:text-[#261915] flex items-center gap-1.5";

export default function SubNavegacion({ activa, badgePedidos }) {
  return (
    <div className="flex gap-8 px-12 bg-white border-b border-[#EFE2DC] text-xs font-semibold text-[#7C6960]">
      <Link to="/locales" className={INACTIVO}>
        Locales
      </Link>

      <Link to="/pedidos" className={activa === "pedidos" ? ACTIVO : INACTIVO}>
        Mis pedidos
        {badgePedidos > 0 && (
          <span className="bg-[#FCEAE7] text-[#D6402F] px-1.5 py-0.5 rounded-full text-[10px]">
            {badgePedidos}
          </span>
        )}
      </Link>

      <a href="#" className={INACTIVO}>
        Mis calificaciones
      </a>
      <a href="profile" className={INACTIVO}>
        Mi cuenta
      </a>

      {activa === "carrito" && (
        <Link to="/confirmar-pedido" className={`${ACTIVO} font-bold`}>
          Carrito
        </Link>
      )}
    </div>
  );
}
