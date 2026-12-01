import { useEffect } from "react";

// Ventana modal. Se cierra con Escape o haciendo clic fuera de ella.
export default function Modal({ titulo, descripcion, children, onCerrar }) {
  // Efecto: escuchar el teclado del documento mientras el modal está abierto (addEventListener, S4).
  useEffect(() => {
    function alPresionarTecla(evento) {
      if (evento.key === "Escape") onCerrar();
    }
    document.addEventListener("keydown", alPresionarTecla);
    return () => document.removeEventListener("keydown", alPresionarTecla);
  }, [onCerrar]);

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <h2 id="modal-titulo" className="modal__titulo">
          {titulo}
        </h2>
        {descripcion && <p className="modal__descripcion">{descripcion}</p>}
        {children}
      </div>
    </div>
  );
}
