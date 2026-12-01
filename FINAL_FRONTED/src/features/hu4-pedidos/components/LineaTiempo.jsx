// tema "preparacion" (ámbar) o "listo" (verde)
function estiloCirculo(estado, tema) {
  if (estado === "hecho") return "bg-[#5B9B2E] text-white";
  if (estado === "actual") {
    return tema === "listo" ? "bg-[#5B9B2E] text-white" : "bg-[#B7791F] text-white";
  }
  return tema === "listo"
    ? "bg-white border border-[#5B9B2E] text-[#5B9B2E]"
    : "bg-[#EFE2DC] text-[#7C6960]";
}

function estiloTitulo(estado, tema) {
  if (estado === "pendiente") return "text-[#7C6960]";
  if (estado === "actual" && tema === "preparacion") return "text-[#B7791F]";
  return "text-[#261915]";
}

function estiloDetalle(estado, tema) {
  if (estado === "pendiente") return "text-[#7C6960]";
  if (tema === "listo") return "text-[#275317]";
  return estado === "actual" ? "text-[#B7791F]" : "text-[#7C6960]";
}

export default function LineaTiempo({ pasos, tema }) {
  // Posición del paso actual: cada paso avanza el 25% de la barra
  let indiceActual = 0;
  pasos.forEach((p, i) => {
    if (p.estado === "actual") indiceActual = i;
  });

  const fondo = tema === "listo" ? "bg-[#5B9B2E]/30" : "bg-[#EFE2DC]";

  return (
    <div className="grid grid-cols-4 relative">
      <div className={`absolute top-3.5 left-[12%] right-[12%] h-0.5 ${fondo}`} />
      <div
        className="absolute top-3.5 left-[12%] h-0.5 bg-[#5B9B2E]"
        style={{ width: `${indiceActual * 25}%` }}
      />

      {pasos.map((paso, i) => (
        <div
          key={paso.titulo}
          className={`text-center relative z-10 flex flex-col items-center ${
            paso.estado === "pendiente" ? "opacity-50" : ""
          }`}
        >
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mb-2 ${estiloCirculo(
              paso.estado,
              tema
            )}`}
          >
            {paso.estado === "hecho" ? "✓" : i + 1}
          </div>
          <span
            className={`block text-xs font-bold ${estiloTitulo(paso.estado, tema)}`}
          >
            {paso.titulo}
          </span>
          <span
            className={`block text-[10px] ${estiloDetalle(paso.estado, tema)}`}
          >
            {paso.detalle}
          </span>
        </div>
      ))}
    </div>
  );
}
