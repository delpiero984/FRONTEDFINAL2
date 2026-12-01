import { useEffect, useId, useRef } from "react";

// Ventana reutilizable para confirmar acciones del carrito.
export default function Confirmacion({ titulo, mensaje, textoConfirmar, onCancelar, onConfirmar, ocupado = false, error = "" }) {
  const ventana = useRef(null);
  const idTitulo = useId();
  const idMensaje = useId();

  useEffect(() => {
    const dialogo = ventana.current;
    dialogo.showModal();
    return () => dialogo.close();
  }, []);

  return (
    <dialog
      ref={ventana}
      aria-labelledby={idTitulo}
      aria-describedby={idMensaje}
      onCancel={(e) => {
        e.preventDefault();
        if (!ocupado) onCancelar();
      }}
      onClick={(e) => {
        if (!ocupado && e.target === e.currentTarget) onCancelar();
      }}
      className="m-auto w-11/12 max-w-md overflow-visible rounded-2xl border border-[#EFE2DC] bg-white p-0 font-sans text-[#261915] shadow-xl backdrop:bg-black/40"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCEAE7] text-xl font-bold text-[#D6402F]">!</span>
          <div className="min-w-0">
            <h2 id={idTitulo} className="text-lg font-bold">{titulo}</h2>
            <p id={idMensaje} className="mt-2 text-sm leading-relaxed text-[#7C6960]">{mensaje}</p>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-xs text-[#D6402F]">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            disabled={ocupado}
            className="cursor-pointer rounded-lg border border-[#EFE2DC] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#FCEAE7] focus-visible:outline-2 focus-visible:outline-[#D6402F]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={ocupado}
            className="cursor-pointer rounded-lg bg-[#D6402F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AB3024] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6402F]"
          >
            {ocupado ? "Procesando..." : textoConfirmar}
          </button>
        </div>
      </div>
    </dialog>
  );
}
