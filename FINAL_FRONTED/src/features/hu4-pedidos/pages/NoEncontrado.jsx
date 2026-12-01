import { Link } from "react-router";
import PantallaCentrada from "../components/PantallaCentrada.jsx";

export default function NoEncontrado() {
  return (
    <PantallaCentrada>
      <div className="rounded-2xl bg-white border border-gray-200 max-w-md w-full p-8">
        <h1 className="text-xl text-stone-900 font-extrabold my-2">
          Página no encontrada
        </h1>
        <p className="text-stone-500 text-sm mb-4">
          La dirección que buscas no existe en Campus Pide.
        </p>
        <Link
          to="/"
          className="inline-block rounded-xl bg-[#D6402F] text-white text-sm font-semibold px-6 py-3"
        >
          Volver al inicio
        </Link>
      </div>
    </PantallaCentrada>
  );
}
