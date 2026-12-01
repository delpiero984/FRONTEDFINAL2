import { NavLink, Outlet } from "react-router";
import { useCarta } from "../features/hu2-local/useCarta.js";
import { ESTADOS_LOCAL } from "../shared/utils/estados.js";
import { iniciales } from "../shared/utils/formato.js";
import Aviso from "../shared/components/Aviso.jsx";
import Imagen from "../shared/components/Imagen.jsx";

// Menú lateral del local. "Reseñas" no aparece: es de HU-6, que el grupo de 5 no desarrolla.
const SECCIONES = [
  {
    titulo: "Atención", // HU-5
    enlaces: [
      { texto: "Bandeja del día", ruta: "/local/bandeja", contador: "pedidosEnCurso" },
      { texto: "Entrega contra código", ruta: "/local/entrega" },
      { texto: "Resumen del día", ruta: "/local/resumen" },
    ],
  },
  {
    titulo: "Carta", // HU-2
    enlaces: [
      { texto: "Mi carta", ruta: "/local/carta" },
      { texto: "Opciones y agregados", ruta: "/local/opciones" },
      { texto: "Agotados del día", ruta: "/local/disponibilidad", contador: "agotados" },
    ],
  },
  {
    titulo: "Local", // HU-2
    enlaces: [
      { texto: "Perfil del local", ruta: "/local/perfil" },
      { texto: "Horario de atención", ruta: "/local/horario" },
    ],
  },
];

// Marco del rol LOCAL (HU-2 y HU-5): cabecera oscura con el estado del local, menú lateral y pie.
// <Outlet /> es el lugar donde React Router pinta la pantalla de la ruta hija actual.
export default function LayoutLocal() {
  const { local, productos, pedidosEnCurso, cambiarEstado } = useCarta();

  const contadores = {
    pedidosEnCurso,
    agotados: productos.filter((p) => p.disponibilidad === "agotado").length,
  };

  return (
    <div className="panel">
      <header className="panel__cabecera">
        <p className="panel__marca">
          Campus Pide <span>· panel del local</span>
        </p>
        <div className="panel__local">
          <Imagen src={local.logoUrl} alt="" etiqueta="" className="panel__logo" />
          {local.nombre}
        </div>
        <div className="panel__derecha">
          <label htmlFor="estado-local" className="panel__etiqueta-estado">
            Estado del local:
          </label>
          <select
            id="estado-local"
            className={`selector-estado selector-estado--${local.estado}`}
            value={local.estado}
            onChange={(evento) => cambiarEstado(evento.target.value)}
          >
            {Object.entries(ESTADOS_LOCAL).map(([clave, estado]) => (
              <option key={clave} value={clave}>
                {estado.nombre}
              </option>
            ))}
          </select>
          <span className="panel__cuenta">
            <span className="avatar">{iniciales(local.nombre)}</span>
            Encargado
          </span>
        </div>
      </header>

      <nav className="panel__lateral" aria-label="Secciones del panel">
        {SECCIONES.map((seccion) => (
          <div key={seccion.titulo} className="lateral__grupo">
            <p className="lateral__titulo">{seccion.titulo}</p>
            {seccion.enlaces.map((enlace) => {
              const cantidad = enlace.contador ? contadores[enlace.contador] : 0;
              return (
                <NavLink key={enlace.ruta} to={enlace.ruta} className="lateral__enlace">
                  {enlace.texto}
                  {cantidad > 0 && <span className="lateral__contador">{cantidad}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <main className="panel__contenido">
        <Outlet />
      </main>

      <footer className="panel__pie">
        <span>Campus Pide · panel del local</span>
        <span>Soporte: campuspide@ulima.edu.pe</span>
        <span>Anexo 1180</span>
        <span className="panel__sesion">Sesión iniciada como {local.nombre}</span>
      </footer>

      <Aviso />
    </div>
  );
}
