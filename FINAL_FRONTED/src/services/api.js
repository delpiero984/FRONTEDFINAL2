// Dirección del backend (Express). Sale de VITE_API_URL (archivo .env); si no existe usa el puerto 5000 local.
// Todas las llamadas fetch del proyecto deben partir de esta constante, nunca de una dirección escrita a mano.
export const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
