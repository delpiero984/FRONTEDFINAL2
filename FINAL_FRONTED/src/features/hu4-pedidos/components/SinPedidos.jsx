export default function SinPedidos() {
  return (
    <div className="rounded-2xl bg-white border border-gray-200 max-w-md w-full p-8 flex flex-col items-center">
      <div className="h-12 w-12 rounded-full bg-red-100 flex justify-center items-center text-red-600 my-2">
        ▤
      </div>
      <h1 className="text-xl text-stone-900 font-extrabold my-2">
        Aún no tienes pedidos
      </h1>
      <p className="text-stone-500 my-2 px-4 py-2 text-sm">
        Cuando pidas en un local del campus verás aquí su avance y su código de
        recojo.
      </p>
      <button
        type="button"
        className="rounded-xl bg-red-600 text-white text-sm font-semibold my-4 px-6 py-3"
      >
        Ver locales abiertos
      </button>
    </div>
  );
}
