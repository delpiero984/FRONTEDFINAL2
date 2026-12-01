import { useTituloPagina } from "../../hooks/useTituloPagina.js";
import EstadoVacio from "./EstadoVacio.jsx";

// Pantalla provisional: indica qué pantalla va aquí, de qué mockup y qué HU la desarrolla.
// Cada integrante la reemplaza por su componente real en el archivo rutas.jsx de su HU.
export default function Pendiente({ mockup, titulo, hu }) {
  useTituloPagina(titulo);
  return (
    <EstadoVacio
      icono="…"
      titulo={titulo}
      texto={`Mockup ${mockup} · ${hu}. Esta pantalla la desarrolla el integrante responsable de la ${hu}.`}
    />
  );
}
