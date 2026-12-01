// Botones de página: ‹ 1 2 3 ›. No se muestra si todo cabe en una sola página.
export default function Paginacion({ pagina, totalPaginas, onCambiar }) {
  if (totalPaginas <= 1) return null;
  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);

  return (
    <nav className="paginacion" aria-label="Paginación">
      <button
        type="button"
        className="paginacion__boton"
        disabled={pagina === 1}
        onClick={() => onCambiar(pagina - 1)}
        aria-label="Página anterior"
      >
        ‹
      </button>
      {paginas.map((numero) => (
        <button
          key={numero}
          type="button"
          className={`paginacion__boton ${numero === pagina ? "paginacion__boton--activa" : ""}`}
          aria-current={numero === pagina ? "page" : undefined}
          onClick={() => onCambiar(numero)}
        >
          {numero}
        </button>
      ))}
      <button
        type="button"
        className="paginacion__boton"
        disabled={pagina === totalPaginas}
        onClick={() => onCambiar(pagina + 1)}
        aria-label="Página siguiente"
      >
        ›
      </button>
    </nav>
  );
}
