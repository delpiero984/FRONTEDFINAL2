import { Link, NavLink, Outlet } from "react-router";
import Aviso from "../shared/components/Aviso.jsx";

// Marco de los roles VISITANTE y COMENSAL (HU-1, HU-3 y HU-4): cabecera clara, pestañas y pie.
// Es un componente común del grupo: los cambios se acuerdan entre todos.
// Pendiente (HU-1): mostrar "Iniciar sesión / Crear cuenta" o el menú de cuenta según la sesión.
export default function LayoutComensal() {
  return (
    <div className="sitio">
      <header className="sitio__cabecera">
        <Link to="/" className="sitio__marca">
          Campus Pide
        </Link>
        <nav className="sitio__nav" aria-label="Navegación principal">
          <NavLink to="/locales" className="sitio__enlace">
            Locales
          </NavLink>
          <NavLink to="/mis-pedidos" className="sitio__enlace">
            Mis pedidos
          </NavLink>
          <NavLink to="/mi-cuenta" className="sitio__enlace">
            Mi cuenta
          </NavLink>
        </nav>
        <div className="sitio__acciones">
          <Link to="/login" className="enlace">
            Iniciar sesión
          </Link>
          <Link to="/carrito" className="boton boton--primario boton--chico">
            Carrito
          </Link>
        </div>
      </header>

      <main className="sitio__contenido">
        <Outlet />
      </main>

      <footer className="sitio__pie">
        <strong>Campus Pide</strong>
        <span>Pedidos anticipados en las cafeterías del campus</span>
        <span>campuspide@ulima.edu.pe</span>
        <Link to="/local/carta" className="sitio__pie-enlace">
          Panel del local (demo HU-2)
        </Link>
      </footer>

      <Aviso />
    </div>
  );
}
