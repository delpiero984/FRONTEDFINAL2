import { createContext } from "react";

// Contexto con TODOS los datos del sistema (usuarios, locales, categorías, productos, pedidos).
// Lo llena <DatosProvider> y se lee con useDatos(). Cada HU construye su propio hook encima.
export const DatosContext = createContext(null);
