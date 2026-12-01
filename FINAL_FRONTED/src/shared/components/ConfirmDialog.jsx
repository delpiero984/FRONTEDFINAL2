import Modal from "./Modal.jsx";

// Pide confirmación antes de una acción destructiva (requisito no funcional).
export default function ConfirmDialog({
  titulo,
  mensaje,
  textoConfirmar = "Sí, continuar",
  textoCancelar = "Cancelar",
  onConfirmar,
  onCancelar,
}) {
  return (
    <Modal titulo={titulo} descripcion={mensaje} onCerrar={onCancelar}>
      <div className="modal__acciones">
        <button type="button" className="boton boton--terciario" onClick={onCancelar}>
          {textoCancelar}
        </button>
        <button type="button" className="boton boton--destructivo" onClick={onConfirmar} autoFocus>
          {textoConfirmar}
        </button>
      </div>
    </Modal>
  );
}
