// Lo que se muestra cuando una vista no tiene datos (requisito no funcional).
export default function EstadoVacio({ icono = "+", titulo, texto, children }) {
  return (
    <div className="estado-vacio">
      <span className="estado-vacio__icono" aria-hidden="true">
        {icono}
      </span>
      <h2 className="estado-vacio__titulo">{titulo}</h2>
      {texto && <p className="estado-vacio__texto">{texto}</p>}
      {children && <div className="estado-vacio__acciones">{children}</div>}
    </div>
  );
}
