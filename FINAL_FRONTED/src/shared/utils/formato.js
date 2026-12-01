// Funciones pequeñas para mostrar datos. Los precios se guardan en céntimos enteros
// (950 = S/ 9.50) para evitar errores de punto flotante como 0.1 + 0.2 (S3).

// 950 → "S/ 9.50"
export const formatearSoles = (cent) => `S/ ${(cent / 100).toFixed(2)}`;

// "6.5" o "6,50" → 650. Si el texto no es un número devuelve NaN.
export const solesACentimos = (texto) => Math.round(Number(String(texto).replace(",", ".")) * 100);

// 650 → "6.50" (para mostrar un precio dentro de un input)
export const centimosATexto = (cent) => (cent / 100).toFixed(2);

// "945112330" → "945 112 330"
export const formatearTelefono = (telefono) => telefono.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");

// contar(1, "producto", "productos") → "1 producto"; contar(3, …) → "3 productos"
export const contar = (cantidad, singular, plural) => `${cantidad} ${cantidad === 1 ? singular : plural}`;

// "Cafetería Central" → "CC"
export const iniciales = (texto) =>
  texto
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join("");

// Siguiente id libre de una lista: el mayor + 1.
export const siguienteId = (lista) => Math.max(0, ...lista.map((item) => item.id)) + 1;
