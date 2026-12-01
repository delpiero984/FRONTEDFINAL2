export default function Franja({ hora, disponible, seleccionada, onElegir }) {
  if (!disponible) {
    return (
      <span className="bg-[#F5ECE8] rounded-xl py-3 text-center text-[#A38F85] line-through text-sm font-medium">
        {hora}
      </span>
    );
  }

  const estilo = seleccionada
    ? "border-2 border-[#D6402F] bg-[#FDF0ED] text-[#B52A1C] font-bold"
    : "border border-[#EFE2DC] bg-white text-[#261915] font-medium";

  return (
    <button
      type="button"
      onClick={onElegir}
      className={`rounded-xl py-3 text-center text-sm cursor-pointer ${estilo}`}
    >
      {hora}
    </button>
  );
}
