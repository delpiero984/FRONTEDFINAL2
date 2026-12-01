import { Link } from "react-router";
import { useTituloPagina } from "../../hooks/useTituloPagina.js";
import EstadoVacio from "./EstadoVacio.jsx";

// Se usa para la ruta "*" (dirección que no existe) y cuando un elemento no se encuentra.
export default function NoEncontrado({ texto = "El enlace pudo cambiar o el elemento ya no existe." }) {
  useTituloPagina("Página no encontrada");
  return (
    <EstadoVacio icono="?" titulo="No encontramos esta página" texto={texto}>
      <Link to="/" className="boton boton--primario">
        Ir al inicio
      </Link>
    </EstadoVacio>
  );
}
