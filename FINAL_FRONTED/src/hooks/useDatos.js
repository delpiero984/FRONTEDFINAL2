import { useContext } from "react";
import { DatosContext } from "../context/DatosContext.js";

// Acceso a los datos comunes del grupo. Cada HU lo usa dentro de su propio hook
// (HU-2: useCarta). Así ninguna pantalla lee el JSON ni el localStorage directamente.
export function useDatos() {
  const contexto = useContext(DatosContext);
  if (!contexto) throw new Error("useDatos debe usarse dentro de <DatosProvider>.");
  return contexto;
}
