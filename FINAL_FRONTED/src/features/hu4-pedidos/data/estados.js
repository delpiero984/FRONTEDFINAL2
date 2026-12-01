export const ESTADOS = {
  // HU-5: el pedido llega "recibido" y el local lo pasa a preparación desde su bandeja
  recibido: {
    etiqueta: "Recibido",
    insignia: "text-[#1D4E89] bg-[#E6EEF9] border border-[#C9DAF2]",
  },
  no_recogido: {
    etiqueta: "No recogido",
    insignia: "text-[#8F2419] bg-[#FCEAE7]",
  },
  preparacion: {
    etiqueta: "En preparación",
    insignia: "text-[#B7791F] bg-[#FFF3E0] border border-[#FFE0B2]",
  },
  listo: {
    etiqueta: "Listo para recoger",
    insignia: "text-white bg-[#5B9B2E]",
  },
  entregado: {
    etiqueta: "Entregado",
    insignia: "text-[#7C6960] bg-[#EFE2DC]",
  },
  cancelado: {
    etiqueta: "Cancelado",
    insignia: "text-[#8F2419] bg-[#FCEAE7]",
  },
  rechazado: {
    etiqueta: "Rechazado",
    insignia: "text-[#8F2419] bg-[#FCEAE7]",
  },
};
