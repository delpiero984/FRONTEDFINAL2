// Lee una imagen elegida con <input type="file">.
// Devuelve su tamaño original y una copia reducida como texto (data URL) que sí cabe en localStorage.
// En la entrega 2 la imagen se subirá al servidor y solo se guardará su ruta.

const LADO_MAXIMO_GUARDADO = 600;

export function leerImagen(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onerror = () => reject(new Error("No se pudo leer el archivo."));
    lector.onload = () => {
      const imagen = new Image();
      imagen.onerror = () => reject(new Error("El archivo elegido no es una imagen válida."));
      imagen.onload = () => {
        // Se dibuja la imagen en un <canvas> más pequeño (API del DOM) y se exporta como JPEG.
        const escala = Math.min(1, LADO_MAXIMO_GUARDADO / Math.max(imagen.width, imagen.height));
        const lienzo = document.createElement("canvas");
        lienzo.width = Math.round(imagen.width * escala);
        lienzo.height = Math.round(imagen.height * escala);
        const contexto = lienzo.getContext("2d");
        contexto.fillStyle = "#ffffff"; // fondo blanco para imágenes con transparencia
        contexto.fillRect(0, 0, lienzo.width, lienzo.height);
        contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
        resolve({ url: lienzo.toDataURL("image/jpeg", 0.8), ancho: imagen.width, alto: imagen.height });
      };
      imagen.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}
