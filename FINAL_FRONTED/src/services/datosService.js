// Capa de acceso a datos. Es el ÚNICO archivo que sabe de dónde salen los datos.
// Entrega 1: el seed.json (carpeta public) + localStorage del navegador.
// Entrega 2: estas funciones pasarán a llamar a la API REST en Express; los componentes no cambian.

const URL_SEED = "/data/seed.json";
const CLAVE_ALMACENAMIENTO = "campus-pide:datos";

// Devuelve los datos guardados en este navegador o, si no hay, descarga el seed con fetch.
export async function cargarDatos() {
  const guardados = leerGuardados();
  if (guardados) return guardados;

  const respuesta = await fetch(URL_SEED);
  if (!respuesta.ok) {
    // respuesta.status es el código HTTP (S1): 404 si el archivo no existe, 500 si falla el servidor...
    throw new Error(`No se pudieron cargar los datos (HTTP ${respuesta.status}).`);
  }
  return respuesta.json();
}

// Guarda todos los datos en localStorage. Devuelve false si el navegador no lo permite o está lleno.
export function guardarDatos(datos) {
  try {
    localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(datos));
    return true;
  } catch {
    return false;
  }
}

// Borra lo guardado para que la próxima carga vuelva a usar el seed original.
export function borrarDatosGuardados() {
  try {
    localStorage.removeItem(CLAVE_ALMACENAMIENTO);
  } catch {
    // Sin acceso a localStorage no hay nada que borrar.
  }
}

function leerGuardados() {
  try {
    const texto = localStorage.getItem(CLAVE_ALMACENAMIENTO);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}
