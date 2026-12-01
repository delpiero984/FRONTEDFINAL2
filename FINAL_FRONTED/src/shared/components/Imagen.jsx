import { useState } from "react";

// Muestra la imagen; si no hay ruta o no carga, muestra el recuadro rayado de los mockups.
export default function Imagen({ src, alt, etiqueta = "foto", className = "" }) {
  const [srcFallido, setSrcFallido] = useState(null);

  if (!src || srcFallido === src) {
    return (
      <div className={`imagen-vacia ${className}`} role="img" aria-label={alt}>
        <span>{etiqueta}</span>
      </div>
    );
  }

  return <img src={src} alt={alt} className={`imagen ${className}`} onError={() => setSrcFallido(src)} />;
}
