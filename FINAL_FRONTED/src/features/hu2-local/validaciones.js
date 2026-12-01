// Validaciones de los formularios de HU-2.
// Cada función devuelve un objeto { campo: "mensaje de error" }. Si está vacío, el formulario es válido.
// La API repite estas mismas reglas en el servidor (campus-pide-api/src/validaciones/hu2.validaciones.js).
import { aMinutos, MINUTOS_FRANJA } from "../../shared/utils/horario.js";
import { solesACentimos } from "../../shared/utils/formato.js";

export const PRECIO_MIN_CENT = 350;
export const PRECIO_MAX_CENT = 1800;
export const MAX_DESCRIPCION_LOCAL = 240;
export const MAX_DESCRIPCION_PRODUCTO = 160;

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEFONO = /^9\d{8}$/;

export const hayErrores = (errores) => Object.keys(errores).length > 0;

export function validarPerfil(form) {
  const errores = {};
  if (!form.nombre.trim()) errores.nombre = "Ingresa el nombre comercial.";
  if (!form.ubicacion.trim()) errores.ubicacion = "Indica dónde está el local dentro del campus.";
  if (form.descripcion.length > MAX_DESCRIPCION_LOCAL) {
    errores.descripcion = `La descripción no puede superar ${MAX_DESCRIPCION_LOCAL} caracteres.`;
  }
  if (!CORREO.test(form.correoContacto)) errores.correoContacto = "Ingresa un correo válido.";
  if (!TELEFONO.test(form.telefono.replaceAll(" ", ""))) {
    errores.telefono = "El teléfono debe tener 9 dígitos y empezar con 9.";
  }
  return errores;
}

export function validarHorario(horario) {
  const errores = {};
  for (const dia of horario) {
    if (!dia.abierto) continue;
    if (!dia.apertura || !dia.cierre) {
      errores[dia.dia] = "Completa la apertura y el cierre.";
    } else if (aMinutos(dia.cierre) - aMinutos(dia.apertura) < MINUTOS_FRANJA) {
      errores[dia.dia] = "El cierre debe ser al menos 30 minutos después de la apertura.";
    }
  }
  return errores;
}

export function validarProducto(form) {
  const errores = {};
  if (!form.nombre.trim()) errores.nombre = "Ingresa el nombre del producto.";
  if (form.descripcion.length > MAX_DESCRIPCION_PRODUCTO) {
    errores.descripcion = `La descripción no puede superar ${MAX_DESCRIPCION_PRODUCTO} caracteres.`;
  }
  if (!form.categoriaId) errores.categoriaId = "Elige una categoría.";

  const precio = solesACentimos(form.precio);
  if (Number.isNaN(precio) || precio < PRECIO_MIN_CENT || precio > PRECIO_MAX_CENT) {
    errores.precio = "El precio debe estar entre S/ 3.50 y S/ 18.00.";
  }

  const minutos = Number(form.tiempoPreparacionMin);
  if (!Number.isInteger(minutos) || minutos < 1) {
    errores.tiempoPreparacionMin = "Indica los minutos de preparación (número entero).";
  }

  if (!form.fotoUrl) errores.fotoUrl = "La fotografía es obligatoria.";
  return errores;
}

export function validarGrupo(form) {
  const errores = {};
  if (!form.nombre.trim()) errores.nombre = "Ingresa el nombre del grupo.";
  if (!form.alternativas.some((a) => a.nombre.trim())) {
    errores.alternativas = "Agrega al menos una alternativa.";
  }
  const precioInvalido = form.alternativas.some((a) => {
    const cent = solesACentimos(a.precio || 0);
    return Number.isNaN(cent) || cent < 0;
  });
  if (precioInvalido) errores.alternativas = "Los precios adicionales deben ser 0 o más.";
  return errores;
}

// Devuelve el mensaje de error o null si el nombre es válido.
export function validarCategoria(nombre, categoriasDelLocal, idActual = null) {
  if (!nombre.trim()) return "Ingresa el nombre de la categoría.";
  const repetida = categoriasDelLocal.some(
    (c) => c.id !== idActual && c.nombre.toLowerCase() === nombre.trim().toLowerCase()
  );
  return repetida ? "Ya existe una categoría con ese nombre." : null;
}
