import { useEffect } from "react";

// Cambia el título de la pestaña del navegador (document.title es parte del DOM, S4).
// Es un efecto porque sincroniza React con algo externo: el navegador.
export function useTituloPagina(titulo) {
  useEffect(() => {
    document.title = `${titulo} · Campus Pide`;
  }, [titulo]);
}
