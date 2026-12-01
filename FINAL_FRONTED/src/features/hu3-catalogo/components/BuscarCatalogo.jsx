import { useState } from "react";
import { useNavigate } from "react-router";

export default function BuscarCatalogo({ localId }) {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState("");

  function buscar(evento) {
    evento.preventDefault();
    const ruta = localId ? `/locales/${localId}` : "/locales";
    const texto = busqueda.trim();
    navigate(texto ? `${ruta}?buscar=${encodeURIComponent(texto)}` : ruta);
  }

  return (
    <form onSubmit={buscar} className="flex min-w-48 flex-1 items-center gap-2">
      <input type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)}
        aria-label={localId ? "Buscar en la carta" : "Buscar local"}
        placeholder={localId ? "Buscar en esta carta..." : "Buscar local..."}
        className="h-11 min-w-0 w-full flex-1 rounded-lg border border-[#EFE2DC] bg-white px-4 text-sm outline-none focus:border-[#D6402F]" />
      <button type="submit" className="rounded-lg border border-[#EFE2DC] bg-white px-3 py-3 text-xs font-semibold text-[#D6402F]">Buscar</button>
    </form>
  );
}
