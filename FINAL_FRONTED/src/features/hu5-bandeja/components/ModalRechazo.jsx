import { useState, useEffect } from "react";

const MOTIVOS = [
  "Producto agotado",
  "Fuera del horario de atención",
  "Capacidad de preparación llena",
  "Otro motivo",
];
const MAX = 160;

export default function ModalRechazo({ pedido, onVolver, onConfirmar }) {
  const [motivo, setMotivo] = useState("");
  const [detalle, setDetalle] = useState("");

  useEffect(() => {
    const f = (e) => e.key === "Escape" && onVolver();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onVolver]);

  return (
    <div className="overlay" onClick={onVolver}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>Rechazar el pedido {pedido.id}</h2>
        <p className="modal-texto">El motivo será visible para el comensal en el detalle de su pedido.</p>

        <fieldset className="motivos">
          <legend className="panel-title">MOTIVO · OBLIGATORIO</legend>
          {MOTIVOS.map((m) => (
            <label key={m} className="radio">
              <input type="radio" name="motivo" checked={motivo === m} onChange={() => setMotivo(m)} />
              <span>{m}</span>
            </label>
          ))}
        </fieldset>

        <label className="panel-title" htmlFor="det">DETALLE PARA EL COMENSAL</label>
        <textarea
          id="det"
          className="detalle"
          maxLength={MAX}
          value={detalle}
          onChange={(e) => setDetalle(e.target.value)}
          placeholder="Ej.: Se terminó el menú ejecutivo antes de tu franja de recojo."
        />
        <div className="ped-meta contador">Máximo {MAX} caracteres. Van {detalle.length}.</div>

        <div className="modal-acciones">
          <button className="btn btn-cancel" onClick={onVolver}>Volver</button>
          <button className="btn btn-destructive" disabled={!motivo} onClick={() => onConfirmar({ motivo, detalle })}>
            Rechazar pedido
          </button>
        </div>
      </div>
    </div>
  );
}