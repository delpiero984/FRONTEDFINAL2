import { ESTADOS_LOCAL } from "../utils/estados.js";

// Etiqueta de estado. Según el sistema de diseño, los estados siempre combinan color y texto.
export default function Badge({ tono = "neutro", children }) {
  return <span className={`badge badge--${tono}`}>{children}</span>;
}

const TONO_ESTADO_LOCAL = { abierto: "exito", suspendido: "alerta", cerrado: "neutro" };

const ETIQUETA_DISPONIBILIDAD = {
  disponible: { tono: "exito", texto: "Disponible" },
  agotado: { tono: "neutro", texto: "Agotado" },
  retirado: { tono: "peligro", texto: "Retirado" },
};

export function BadgeEstadoLocal({ estado }) {
  return <Badge tono={TONO_ESTADO_LOCAL[estado]}>{ESTADOS_LOCAL[estado].nombre}</Badge>;
}

export function BadgeDisponibilidad({ valor }) {
  const { tono, texto } = ETIQUETA_DISPONIBILIDAD[valor];
  return <Badge tono={tono}>{texto}</Badge>;
}
