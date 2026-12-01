import { useNombreUsuario } from "../../../hooks/useNombreUsuario.js";
import BotonCarrito from "./BotonCarrito";
import { textoHorario } from "../utils/horarioLocal.js";
import { useCarrito } from "../context/useCarrito.js";

import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";

export default function CartaLocal({ nombreLocal }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [parametros] = useSearchParams();
  const { consultarAPI } = useCarrito();
  const [localActual, setLocalActual] = useState(null);
  const [locales, setLocales] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    let consulta = 0;

    async function obtenerCarta(inicial = false) {
      const numero = ++consulta;
      if (inicial === true) setCargando(true);
      try {
        const locales = await consultarAPI("/catalogo/locales");
        // Las rutas antiguas siguen funcionando; las nuevas usan el ID.
        const encontrado = locales.find(l => id !== undefined
          ? l.id === Number(id) : l.nombre === nombreLocal);
        if (!encontrado) {
          throw new Error("Local no encontrado");
        }

        const datos = await consultarAPI(`/catalogo/locales/${encontrado.id}/productos`);
        if (activo && numero === consulta) {
          setError("");
          setLocalActual(encontrado);
          setLocales(locales);
          setProductos(datos.map(producto => ({
            ...producto,
            precio: Number(producto.precio)
          })));
        }
      } catch (error) {
        if (activo && numero === consulta) setError(error.message);
      } finally {
        if (activo && numero === consulta) setCargando(false);
      }
    }

    obtenerCarta(true);
    window.addEventListener("focus", obtenerCarta);
    return () => { activo = false; window.removeEventListener("focus", obtenerCarta); };
  }, [id, nombreLocal, consultarAPI]);

  if (cargando || (!error && (id !== undefined ? localActual?.id !== Number(id) : localActual?.nombre !== nombreLocal))) {
    return <p className="p-8 text-center text-[#7C6960]">Cargando carta...</p>;
  }

  if (error) {
    return (
      <div className="p-8 text-center text-[#D6402F]">
        <p>{error}</p>
        <button className="mt-4 rounded-lg bg-[#D6402F] px-4 py-2 text-white"
          onClick={() => navigate("/locales")}>
          Volver a locales
        </button>
      </div>
    );
  }

  return <CartaContenido key={`${localActual.id}-${parametros.get("buscar") || ""}`} local={localActual} locales={locales} productos={productos} />;
}

function CartaContenido({ local, locales, productos }) {
  const navigate = useNavigate();
  const usuarioVisible = useNombreUsuario();
  const { rutaDelLocal } = useCarrito();

  const [categoria, setCategoria] = useState("Todos");
  const [parametros] = useSearchParams();
  const [busqueda, setBusqueda] = useState(parametros.get("buscar") || "");

  const [precioMaximo, setPrecioMaximo] = useState("todos");
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [productoAgotado, setProductoAgotado] = useState(null); // producto agotado que se está viendo

  // Lista de categorías sin repetir
  const categorias = ["Todos"];
  for (let i = 0; i < productos.length; i++) {
    if (!categorias.includes(productos[i].categoria)) {
      categorias.push(productos[i].categoria);
    }
  }

  const productosFiltrados = [];
  for (let i = 0; i < productos.length; i++) {
    const producto = productos[i];

    const coincideCategoria =
      categoria === "Todos" || producto.categoria === categoria;

    const coincideBusqueda = producto.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincidePrecio =
      precioMaximo === "todos" || producto.precio <= Number(precioMaximo);

    const coincideDisponibilidad = !soloDisponibles || producto.disponible;

    if (
      coincideCategoria &&
      coincideBusqueda &&
      coincidePrecio &&
      coincideDisponibilidad
    ) {
      productosFiltrados.push(producto);
    }
  }

  const productosPorPagina = 8;

  const totalPaginas = Math.max(
    1,
    Math.ceil(productosFiltrados.length / productosPorPagina)
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const productosPagina = productosFiltrados.slice(
    (paginaActual - 1) * productosPorPagina,
    paginaActual * productosPorPagina
  );

  const inicio =
    productosFiltrados.length === 0
      ? 0
      : (paginaActual - 1) * productosPorPagina + 1;

  const fin = Math.min(
    paginaActual * productosPorPagina,
    productosFiltrados.length
  );

  const numerosPagina = [];
  for (let n = 1; n <= totalPaginas; n++) {
    numerosPagina.push(n);
  }

  function reiniciarPagina() {
    setPagina(1);
  }

  function verSimilares() {
    setCategoria(productoAgotado.categoria);
    setSoloDisponibles(true);
    setBusqueda("");
    setPrecioMaximo("todos");
    reiniciarPagina();
    setProductoAgotado(null);
  }

  function cambiarPagina(numero) {
    if (numero >= 1 && numero <= totalPaginas) {
      setPagina(numero);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFFBF8] flex flex-col font-sans text-[#261915]">
      <div className="flex flex-1 flex-col rounded-t-xl border border-[#EFE2DC] bg-[#FFFBF8] overflow-hidden">
                {/* Barra de navegación */}
                <header className="border-b border-[#EFE2DC] bg-[#FFFFFF]">
                    <div className="flex flex-wrap items-center gap-3 px-9 py-3">

                        <h2
                            onClick={() => navigate("/locales")}
                            className="text-xl font-bold text-[#D6402F] mr-1 cursor-pointer"
                        >
                            Campus Pide
                        </h2>

                        <select
                            onChange={(evento) => {
                                if (evento.target.value !== "") {
                                    navigate(rutaDelLocal(evento.target.value));
                                }
                            }}
                            value={local.id}
                            className="rounded-lg border border-[#EFE2DC] bg-[#FFFFFF] px-3 py-3 text-xs text-[#261915] outline-none"
                        >
                            <option value="" disabled>
                                Seleccionar local
                            </option>
                            {locales.map(l => (
                                <option key={l.id} value={l.id}>
                                    {l.nombre}
                                </option>
                            ))}
                        </select>


                        <input
                          type="text"
                          placeholder="Buscar en esta carta..."
                          value={busqueda}
                          onChange={(e) => {
                            setBusqueda(e.target.value);
                            reiniciarPagina();
                          }}
                          className="h-11 min-w-55 w-full flex-1 rounded-lg border border-[#EFE2DC] bg-white px-4 text-sm text-[#261915] outline-none focus:border-[#D6402F]"
                        />
                        <BotonCarrito />

                        <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-[#EFE2DC] bg-white px-3 py-2.5 text-xs text-[#261915]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FCEAE7] text-[10px] font-bold text-[#D6402F]">
              {usuarioVisible.iniciales}
            </span>
            {usuarioVisible.nombre}
            <span className="text-[10px] text-[#7C6960]">▼</span>
          </button>
                    </div>

                    {/* Navegación */}
                    <nav className="flex gap-7 border-t border-[#EFE2DC] px-10">
                        <a
                            href="/locales"
                            className="border-b-2 border-[#D6402F] px-2 py-3 text-xs font-semibold text-[#D6402F]"
                        >
                            Locales
                        </a>

                        <a
                            href="#"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mis pedidos
                        </a>

                        <a
                            href="#"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mis calificaciones
                        </a>

                        <a
                            href="#"
                            className="px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
                        >
                            Mi cuenta
                        </a>
                    </nav>
                </header>

                {/* Contenido principal */}
                <main className="mx-auto w-full max-w-275 flex-1 px-4 pt-3 pb-7">
        {/* RUTA */}
        <div className="mb-2 flex items-center gap-2 text-[11px] text-[#7C6960]">
          <button
            type="button"
            onClick={() => navigate("/locales")}
            className="cursor-pointer hover:text-[#D6402F]"
          >
            Locales
          </button>

          <span>›</span>

          <span className="font-semibold text-[#261915]">
            {local.nombre}
          </span>
        </div>

        {/* INFORMACIÓN DEL LOCAL */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EFE2DC] bg-white p-3">

          <div className="flex min-w-0 items-center gap-3">

            {/* IMAGEN DEL LOCAL */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#FCEAE7]"
              style={{ backgroundImage: "repeating-linear-gradient(135deg, #FCEAE7 0px, #FCEAE7 7px, #F7DFD9 7px, #F7DFD9 14px)" }}>
              {local.imagen ? (
                <img
                  src={local.imagen}
                  alt={local.nombre}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[9px] text-[#7C6960]">foto</span>
              )}
            </div>

            {/* NOMBRE, HORARIO Y CALIFICACIONES */}
            <div className="min-w-0">

              <div className="flex flex-wrap items-center gap-2">

                <h2 className="text-sm font-bold text-[#261915]">
                  {local.nombre}
                </h2>

                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-semibold text-white ${
                    local.abierto
                      ? "bg-[#5B9B2E]"
                      : "bg-[#7C6960]"
                  }`}
                >
                  {local.abierto ? "Abierto" : "Cerrado"}
                </span>

              </div>

              <p className="mt-1 text-[11px] leading-relaxed text-[#7C6960]">

                {local.ubicacion && (
                  <>
                    {local.ubicacion} ·{" "}
                  </>
                )}

                <>{textoHorario(local)} ·{" "}</>

                {local.preparacion && (
                  <>
                    {local.preparacion} de preparación ·{" "}
                  </>
                )}

                {local.calificacion} ★ ({local.cantidadCalificaciones ?? 0})

              </p>

            </div>
          </div>

          <button
            type="button"
            className="cursor-pointer rounded-lg border border-[#EFE2DC] bg-white px-4 py-2.5 text-[11px] font-semibold text-[#261915] transition-colors hover:bg-[#FCEAE7]"
          >
            Ver reseñas
          </button>

        </div>

        {/* CATEGORÍAS */}
        <div className="mb-2 flex flex-wrap gap-2">

          {categorias.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setCategoria(item);
                reiniciarPagina();
              }}
              className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                categoria === item
                  ? "border-[#D6402F] bg-[#D6402F] text-white"
                  : "border-[#EFE2DC] bg-white text-[#7C6960] hover:bg-[#FCEAE7]"
              }`}
            >
              {item}
            </button>
          ))}

        </div>

        {/* FILTROS */}
        <div className="mb-3 flex flex-wrap items-center justify-end gap-2 border-b border-[#EFE2DC] pb-3">

          <input
            type="text"
            value={busqueda}
            placeholder="Buscar en esta carta..."
            onChange={(e) => {
              setBusqueda(e.target.value);
              reiniciarPagina();
            }}
            className="w-60 max-w-full rounded-lg border border-[#EFE2DC] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#D6402F]"
          />

          <select
            value={precioMaximo}
            onChange={(e) => {
              setPrecioMaximo(e.target.value);
              reiniciarPagina();
            }}
            className="cursor-pointer rounded-lg border border-[#EFE2DC] bg-white px-3 py-2.5 text-xs"
          >
            <option value="todos">Todos los precios</option>
            <option value="5">Hasta S/ 5</option>
            <option value="10">Hasta S/ 10</option>
            <option value="15">Hasta S/ 15</option>
            <option value="20">Hasta S/ 20</option>
            <option value="30">Hasta S/ 30</option>
          </select>

          <label className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-2.5 text-xs font-semibold ${soloDisponibles ? "bg-[#FCEAE7] text-[#D6402F]" : "bg-white text-[#7C6960]"}`}>

            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(e) => {
                setSoloDisponibles(e.target.checked);
                reiniciarPagina();
              }}
              className="sr-only"
            />

            Solo disponibles {soloDisponibles ? "×" : ""}

          </label>

        </div>

        {/* PRODUCTOS */}
        {productosPagina.length > 0 ? (

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">

            {productosPagina.map((producto) => (

              <div
                key={producto.id}
                className={`flex flex-col overflow-hidden rounded-xl border border-[#EFE2DC] bg-white shadow-sm ${
                  !producto.disponible ? "opacity-50" : ""
                }`}
              >

                {/* IMAGEN DEL PRODUCTO:*/}
                <div
                  className="relative flex h-28 items-center justify-center overflow-hidden bg-[#FCEAE7]"
                  style={{ backgroundImage: "repeating-linear-gradient(135deg, #FCEAE7 0px, #FCEAE7 7px, #F7DFD9 7px, #F7DFD9 14px)" }}
                >
                  {producto.imagen ? (
                    <img
                      src={producto.imagen}
                      alt={producto.nombre}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-mono text-[10px] tracking-wider text-[#7C6960]">
                      foto 1:1
                    </span>
                  )}
                </div>

                {/* INFORMACIÓN DEL PRODUCTO */}
                <div className="flex flex-1 flex-col p-2.5">

                  <h3 className="text-sm font-bold text-[#261915]">
                    {producto.nombre}
                  </h3>

                  {!producto.disponible && (
                    <span className="mt-1 w-fit rounded-full bg-[#EFE2DC] px-2 py-1 text-[9px] font-semibold text-[#7C6960]">
                      Agotado
                    </span>
                  )}

                  <p className="mt-1 flex-1 text-xs leading-relaxed text-[#7C6960]">
                    {producto.descripcion}
                  </p>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">

                    <span className="text-sm font-bold text-[#261915]">
                      S/ {producto.precio.toFixed(2)}
                    </span>

                    {producto.disponible ? (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/productos/${producto.id}`, {
                            state: { producto: producto, local: local, ruta: rutaDelLocal(local.id) },
                          })
                        }
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                          local.abierto
                            ? "cursor-pointer bg-[#D6402F] text-white hover:bg-[#AB3024] active:scale-95"
                            : "cursor-pointer border border-[#EFE2DC] bg-white text-[#7C6960] hover:bg-[#FCEAE7]"
                        }`}
                      >
                        {local.abierto ? "Agregar" : "Ver detalle"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setProductoAgotado(producto)}
                        className="cursor-pointer rounded-lg border border-[#EFE2DC] bg-white px-4 py-2 text-xs font-semibold text-[#7C6960] hover:bg-[#FCEAE7]"
                      >
                        Ver detalle
                      </button>
                    )}

                  </div>

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="rounded-xl border border-[#EFE2DC] bg-white px-5 py-5 text-center shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[10px]">
              {busqueda.trim() && (
                <button type="button" onClick={() => { setBusqueda(""); reiniciarPagina(); }} className="rounded-full bg-[#FCEAE7] px-3 py-1 font-semibold text-[#D6402F]">
                  «{busqueda.trim()}» ×
                </button>
              )}
              {categoria !== "Todos" && (
                <button type="button" onClick={() => { setCategoria("Todos"); reiniciarPagina(); }} className="rounded-full bg-[#FCEAE7] px-3 py-1 font-semibold text-[#D6402F]">
                  {categoria} ×
                </button>
              )}
              {precioMaximo !== "todos" && (
                <button type="button" onClick={() => { setPrecioMaximo("todos"); reiniciarPagina(); }} className="rounded-full bg-[#FCEAE7] px-3 py-1 font-semibold text-[#D6402F]">
                  Hasta S/ {precioMaximo} ×
                </button>
              )}
              {soloDisponibles && (
                <button type="button" onClick={() => { setSoloDisponibles(false); reiniciarPagina(); }} className="rounded-full bg-[#FCEAE7] px-3 py-1 font-semibold text-[#D6402F]">
                  Solo disponibles ×
                </button>
              )}
              <button type="button" onClick={() => { setBusqueda(""); setCategoria("Todos"); setPrecioMaximo("todos"); setSoloDisponibles(false); setPagina(1); }} className="px-2 font-semibold text-[#D6402F] hover:underline">
                Limpiar todo
              </button>
            </div>
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#FCEAE7] text-xl font-bold text-[#D6402F]">?</div>
            <h3 className="text-sm font-bold text-[#261915]">Ningún producto coincide con tu búsqueda</h3>
            <p className="mt-2 text-xs text-[#7C6960]">Prueba con otro término, sube el límite de precio o revisa la carta completa del local.</p>
            <button type="button" onClick={() => { setBusqueda(""); setCategoria("Todos"); setPrecioMaximo("todos"); setSoloDisponibles(false); setPagina(1); }} className="mt-4 cursor-pointer rounded-lg bg-[#D6402F] px-5 py-3 text-xs font-semibold text-white hover:bg-[#AB3024]">
              Ver toda la carta
            </button>
          </div>

        )}

        {/* PAGINACIÓN */}
        {productosFiltrados.length > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-4">

          <p className="text-xs text-[#7C6960]">
            Mostrando {inicio} a {fin} de{" "}
            {productosFiltrados.length} productos
          </p>

          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              disabled={paginaActual === 1}
              onClick={() => cambiarPagina(paginaActual - 1)}
              className="rounded-lg border border-[#EFE2DC] bg-white px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
            >
              ‹
            </button>

            {numerosPagina.map((numero) => (

              <button
                key={numero}
                type="button"
                onClick={() => cambiarPagina(numero)}
                className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 text-xs font-semibold ${
                  paginaActual === numero
                    ? "bg-[#D6402F] text-white"
                    : "border border-[#EFE2DC] bg-white text-[#261915] hover:bg-[#FCEAE7]"
                }`}
              >
                {numero}
              </button>

            ))}

            <button
              type="button"
              disabled={paginaActual === totalPaginas}
              onClick={() => cambiarPagina(paginaActual + 1)}
              className="rounded-lg border border-[#EFE2DC] bg-white px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
            >
              ›
            </button>

          </div>
        </div>}

                </main>
                {/* Footer */}
                <footer className="flex flex-wrap items-center justify-between gap-3 bg-[#261915] px-10 py-4 text-[10px] text-[#FFFFFF]">

                    <div className="flex flex-wrap items-center gap-6">
                        <span className="font-bold">Campus Pide</span>

                        <a href="/locales">
                            Locales
                        </a>

                        <a href="#">
                            Cómo funciona
                        </a>

                        <a href="#">
                            Términos del servicio
                        </a>

                        <span>campuspide@ulima.edu.pe</span>
                    </div>

                    <span className="text-[#7C6960]">
                        © Universidad de Lima
                    </span>
                </footer>

      </div>

      {/* Ventana: producto agotado */}
      {productoAgotado && (
        <div
          onClick={() => setProductoAgotado(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl border border-[#EFE2DC] bg-white p-5 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setProductoAgotado(null)}
              className="absolute right-3 top-3 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-sm text-[#7C6960] hover:bg-[#FCEAE7]"
            >
              ×
            </button>

            <div
              className="flex h-36 items-center justify-center overflow-hidden rounded-xl"
              style={{ backgroundImage: "repeating-linear-gradient(135deg, #FCEAE7 0px, #FCEAE7 7px, #F7DFD9 7px, #F7DFD9 14px)" }}
            >
              {productoAgotado.imagen && (
                <img
                  src={productoAgotado.imagen}
                  alt={productoAgotado.nombre}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold text-[#261915]">{productoAgotado.nombre}</h3>
              <span className="rounded-full bg-[#EFE2DC] px-2 py-1 text-[10px] font-semibold text-[#261915]">
                Agotado
              </span>
            </div>

            <p className="mt-2 text-sm text-[#7C6960]">
              {productoAgotado.descripcion} Se agotó por hoy en {local.nombre}.
            </p>

            <p className="mt-4 text-xl font-bold text-[#261915]">
              S/ {productoAgotado.precio.toFixed(2)}
            </p>

            <button
              type="button"
              disabled
              className="mt-4 w-full cursor-not-allowed rounded-lg bg-[#EFE2DC] py-3 text-sm font-semibold text-[#7C6960]"
            >
              Agotado por hoy
            </button>

            <button
              type="button"
              onClick={verSimilares}
              className="mt-3 w-full cursor-pointer rounded-lg border border-[#D6402F] bg-white py-3 text-sm font-semibold text-[#D6402F] transition-all hover:bg-[#FCEAE7] active:scale-95"
            >
              Ver productos similares
            </button>
          </div>
        </div>
      )}
    </div>
  );
}