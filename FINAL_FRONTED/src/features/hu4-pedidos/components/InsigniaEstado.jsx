import { ESTADOS } from "../data/estados.js";

export default function InsigniaEstado({ estado }) {
  const { etiqueta, insignia } = ESTADOS[estado];
  return (
    <span
      className={`text-xs font-semibold rounded-full px-5 py-2 text-center ${insignia}`}
    >
      {etiqueta}
    </span>
  );
}
