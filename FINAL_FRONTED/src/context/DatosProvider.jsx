import { useEffect, useState } from "react";
import { DatosContext } from "./DatosContext.js";
import { borrarDatosGuardados, cargarDatos, guardarDatos } from "../services/datosService.js";

const DURACION_AVISO_MS = 4000;

// Fuente de datos ÚNICA del grupo. Todas las HU leen y escriben aquí, así un cambio de una HU
// (por ejemplo, un producto agotado en HU-2) lo ven las demás (HU-3 lo muestra atenuado).
export function DatosProvider({ children }) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  // Efecto: cargar los datos una sola vez, al montar ([] = sin dependencias).
  useEffect(() => {
    cargarDatos()
      .then(setDatos)
      .catch(setError)
      .finally(() => setCargando(false));
  }, []);

  // Efecto: el aviso desaparece solo; la función de limpieza cancela el temporizador.
  useEffect(() => {
    if (!aviso) return;
    const temporizador = setTimeout(() => setAviso(null), DURACION_AVISO_MS);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  function mostrarAviso(texto, tipo = "exito") {
    setAviso({ texto, tipo, id: Date.now() });
  }

  // Aplica un cambio, lo guarda en el navegador y notifica el resultado (requisito no funcional).
  // "actualizar" recibe los datos actuales y devuelve una COPIA modificada: nunca se muta el estado.
  function guardarCambio(actualizar, mensajeExito) {
    const nuevosDatos = actualizar(datos);
    setDatos(nuevosDatos);
    if (guardarDatos(nuevosDatos)) {
      mostrarAviso(mensajeExito);
    } else {
      mostrarAviso("El cambio se aplicó, pero no se pudo guardar en este navegador.", "error");
    }
  }

  // Vuelve a los datos originales del seed (útil para demostraciones).
  async function restablecerDatos() {
    borrarDatosGuardados();
    try {
      setDatos(await cargarDatos());
      mostrarAviso("Se restauraron los datos de prueba.");
    } catch (e) {
      setError(e);
    }
  }

  if (cargando) return <p className="pantalla-carga">Cargando Campus Pide…</p>;
  if (error || !datos) {
    return (
      <div className="pantalla-carga">
        <p>No pudimos cargar los datos.</p>
        <p className="texto-tenue">{error?.message}</p>
      </div>
    );
  }

  const valor = {
    datos,
    guardarCambio,
    mostrarAviso,
    aviso,
    cerrarAviso: () => setAviso(null),
    restablecerDatos,
  };

  return <DatosContext.Provider value={valor}>{children}</DatosContext.Provider>;
}
