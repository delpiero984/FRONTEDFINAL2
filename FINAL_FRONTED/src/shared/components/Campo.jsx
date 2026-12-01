// Etiqueta + control + mensaje. El error se muestra junto al campo (requisito no funcional).
// El <label htmlFor> asociado al control mejora la accesibilidad (S2).
export default function Campo({ id, etiqueta, error, ayuda, children }) {
  return (
    <div className="campo">
      <label htmlFor={id} className="campo__etiqueta">
        {etiqueta}
      </label>
      {children}
      {error ? <p className="campo__error">{error}</p> : ayuda && <p className="campo__ayuda">{ayuda}</p>}
    </div>
  );
}
