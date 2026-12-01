// Textos de los estados que define el contrato de datos.

export const ESTADOS_LOCAL = {
  abierto: { nombre: "Abierto", descripcion: "Recibiendo pedidos con normalidad." },
  suspendido: {
    nombre: "Recepción suspendida",
    descripcion: "Sigues visible en el directorio, pero no aceptas nuevos pedidos.",
  },
  cerrado: { nombre: "Cerrado", descripcion: "Apareces como cerrado hasta tu próximo horario de atención." },
};

export const DISPONIBILIDAD = {
  disponible: "Disponible",
  agotado: "Agotado del día",
  retirado: "Retirado de la carta",
};
