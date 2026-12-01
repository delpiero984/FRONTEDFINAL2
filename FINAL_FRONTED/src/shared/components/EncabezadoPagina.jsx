// Migas de pan, título, subtítulo y botones de acción de cada pantalla.
export default function EncabezadoPagina({ migas = [], titulo, subtitulo, acciones }) {
  return (
    <header className="encabezado">
      <div>
        {migas.length > 0 && (
          <nav className="migas" aria-label="Ruta">
            {migas.join(" › ")}
          </nav>
        )}
        <h1 className="encabezado__titulo">{titulo}</h1>
        {subtitulo && <p className="encabezado__subtitulo">{subtitulo}</p>}
      </div>
      {acciones && <div className="encabezado__acciones">{acciones}</div>}
    </header>
  );
}
