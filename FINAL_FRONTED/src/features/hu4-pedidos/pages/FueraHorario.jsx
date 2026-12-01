import PantallaCentrada from "../components/PantallaCentrada.jsx";

const FRANJAS_TARDE = [
  { hora: "18:00", fueraDeHorario: false },
  { hora: "18:30", fueraDeHorario: false },
  { hora: "19:30", fueraDeHorario: true },
];

export default function FueraHorario() {
  return (
    <PantallaCentrada>
      <div className="rounded-xl bg-white max-w-md w-full p-8">
        <div className="border border-[#B7791F] bg-[#faeed2] rounded-xl p-4">
          <p className="text-amber-900/70 text-sm text-left">
            La franja quedó fuera del horario del local. Elige otra hora para
            continuar
          </p>
        </div>

        <div className="flex gap-3 w-full my-3">
          {FRANJAS_TARDE.map((f) =>
            f.fueraDeHorario ? (
              <span
                key={f.hora}
                className="flex-1 py-3 border border-[#B7791F] rounded-xl text-center line-through text-amber-900/60 font-medium bg-[#faeed2] decoration-amber-900/60 cursor-not-allowed"
              >
                {f.hora}
              </span>
            ) : (
              <span
                key={f.hora}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-center text-gray-700 font-medium bg-white shadow-sm cursor-pointer"
              >
                {f.hora}
              </span>
            )
          )}
        </div>

        <div>
          <button
            type="button"
            disabled
            className="my-2 rounded-xl font-semibold bg-[#EFE2DC] text-stone-500 w-full p-4 cursor-not-allowed"
          >
            Confirmar pedido
          </button>
          <p className="text-xs text-stone-400 font-medium text-left">
            El local cierra a las 19:00. La última franja de recojo es 18:30.
          </p>
        </div>
      </div>
    </PantallaCentrada>
  );
}
