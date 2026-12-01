import { useDatos } from "../../hooks/useDatos.js";

// Aviso flotante que notifica el resultado de cada operación de escritura (requisito no funcional).
// Cualquier HU lo dispara con mostrarAviso() o guardarCambio() de useDatos().
export default function Aviso() {
  const { aviso, cerrarAviso } = useDatos();
  if (!aviso) return null;

  return (
    <div key={aviso.id} className={`aviso aviso--${aviso.tipo}`} role="status">
      <span aria-hidden="true">{aviso.tipo === "exito" ? "✓" : "!"}</span>
      <p>{aviso.texto}</p>
      <button type="button" className="aviso__cerrar" onClick={cerrarAviso} aria-label="Cerrar aviso">
        ✕
      </button>
    </div>
  );
}
