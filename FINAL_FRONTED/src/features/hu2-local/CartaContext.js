import { createContext } from "react";

// Datos de HU-2 (el local que inició sesión, sus categorías y sus productos).
// Lo llena <CartaProvider> con lo que responde la API y se lee con useCarta().
export const CartaContext = createContext(null);
