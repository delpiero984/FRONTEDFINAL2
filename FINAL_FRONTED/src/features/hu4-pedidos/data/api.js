// Dirección del backend de la HU-4 (backend/server.js)
export const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
