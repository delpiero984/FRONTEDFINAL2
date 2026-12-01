import { useNombreUsuario } from "../../../hooks/useNombreUsuario.js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import BotonCarrito from "../components/BotonCarrito";
import Confirmacion from "../components/Confirmacion";
import { useCarrito } from "../context/useCarrito.js";

export default function Carrito() {
  const navigate = useNavigate();
  const usuarioVisible = useNombreUsuario();
  const { items, local, subtotal, cargando, ocupado, error, cambiarCantidad, quitar, vaciar, validar, cargarCarrito, consultarAPI, rutaDelLocal } = useCarrito();
  const [mensaje, setMensaje] = useState("");
  const [cargandoAlternativas, setCargandoAlternativas] = useState(false);
  const [mostrarVaciar, setMostrarVaciar] = useState(false);
  const [mostrarAgotado, setMostrarAgotado] = useState(false);
  const [posicion, setPosicion] = useState(0);
  const [catalogo, setCatalogo] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [errorCatalogo, setErrorCatalogo] = useState("");
  const hayItems = items.length > 0;
  const localId = local?.id;

  useEffect(() => {
    cargarCarrito().catch(() => { });
  }, []);

  useEffect(() => {
    let activo = true;
    setCatalogo([]);
    setErrorCatalogo("");

    async function obtenerCatalogo() {
      try {
        if (localId) {
          const productos = await consultarAPI(`/catalogo/locales/${localId}/productos`);

          if (activo) {
            setCatalogo(productos.map(p => ({
              ...p,
              precio: Number(p.precio)
            })));
          }
        } else {
          const locales = await consultarAPI("/catalogo/locales");
          const abiertos = locales.filter(l => l.abierto).slice(0, 3);
          const sugeridos = [];

          for (const l of abiertos) {
            const productos = await consultarAPI(`/catalogo/locales/${l.id}/productos`);
            const producto = productos.find(p => p.disponible);

            if (producto) {
              sugeridos.push({
                producto: {
                  ...producto,
                  precio: Number(producto.precio)
                },
                local: l,
                ruta: rutaDelLocal(l.id)
              });
            }
          }

          if (activo) {
            setFavoritos(sugeridos);
          }
        }
      } catch (e) {
        if (activo) {
          setErrorCatalogo(e.message);
        }
      }
    }

    obtenerCatalogo();

    return () => {
      activo = false;
    };
  }, [localId, consultarAPI, rutaDelLocal]);

  function estaAgotado(item) {
    return !item.disponible;
  }

  let unidades = 0;
  let totalProductos = 0;
  let totalAgregados = 0;
  for (const item of items) {
    unidades += item.cantidad;
    totalProductos += item.precioBase * item.cantidad;
    totalAgregados += item.precioExtras * item.cantidad;
  }

  const agotados = items.filter(estaAgotado);
  const itemAgotado = agotados[0] || null;
  let opciones = [];
  if (itemAgotado !== null) {
    const disponibles = catalogo.filter(p => p.disponible && p.id !== itemAgotado.productoId);
    opciones = disponibles.filter(p => p.categoria === itemAgotado.categoria)
      .concat(disponibles.filter(p => p.categoria !== itemAgotado.categoria)).slice(0, 3);
  }
  const seleccionado = posicion < opciones.length ? posicion : 0;

  function reemplazarAgotado() {
    const nuevo = opciones[seleccionado];
    if (!nuevo || !itemAgotado) return;
    // Se configura primero el nuevo producto: puede tener opciones obligatorias.
    navigate(`/productos/${nuevo.id}`, {
      state: {
        producto: nuevo, local, ruta: rutaDelLocal(local.id),
        reemplazarDetalleId: itemAgotado.id, cantidad: itemAgotado.cantidad,
      }
    });
  }

  async function quitarAgotado() {
    if (itemAgotado && await quitar(itemAgotado.id)) {
      setPosicion(0);
      if (agotados.length <= 1) {
        setMostrarAgotado(false);
        setMensaje("Producto eliminado. Puedes volver a validar tu carrito.");
      }
    }
  }

  async function continuarPedido() {
    setMensaje("");
    const resultado = await validar();
    if (resultado === "agotados") {
      setMostrarAgotado(true);
      setPosicion(0);
      setCatalogo([]);
      setErrorCatalogo("");
      setCargandoAlternativas(true);
      try {
        const productos = await consultarAPI(`/catalogo/locales/${localId}/productos`);
        setCatalogo(productos.map(p => ({ ...p, precio: Number(p.precio) })));
      } catch (e) { setErrorCatalogo(e.message); }
      finally { setCargandoAlternativas(false); }
    } else if (resultado === "ok") {
      setMostrarAgotado(false);
      navigate("/confirmar-pedido");
    }
  }

  const nombreLocal = local?.nombre || "";
  const rutaLocal = rutaDelLocal(localId);

  function configurarFavorito(fav) {
    navigate(`/productos/${fav.producto.id}`, { state: { producto: fav.producto, local: fav.local, ruta: fav.ruta } });
  }

  function confirmarVaciar() { setMostrarVaciar(true); }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFBF8] font-sans text-[#261915]">
      {/* Barra superior */}
      <header className="border-b border-[#EFE2DC] bg-white">
        <div className="flex items-center gap-3 px-9 py-3">
          <h2
            onClick={() => navigate("/locales")}
            className="mr-1 shrink-0 cursor-pointer text-xl font-bold text-[#D6402F]"
          >
            Campus Pide
          </h2>

          <button
            type="button"
            onClick={() => navigate(rutaLocal)}
            className="shrink-0 rounded-lg border border-[#EFE2DC] bg-white px-3 py-3 text-xs"
          >
            {hayItems ? nombreLocal : "Seleccionar local"}
          </button>

          <input
            type="search"
            placeholder="Buscar local..."
            className="h-11 min-w-0 flex-1 rounded-lg border border-[#EFE2DC] bg-white px-4 text-sm outline-none"
          />

          <BotonCarrito />

          <button
            type="button"
            className="flex shrink-0 items-center gap-2 rounded-lg border border-[#EFE2DC] bg-white px-3 py-2.5 text-xs text-[#261915]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FCEAE7] text-[10px] font-bold text-[#D6402F]">
              {usuarioVisible.iniciales}
            </span>
            {usuarioVisible.nombre}
            <span className="text-[10px] text-[#7C6960]">▼</span>
          </button>
        </div>

        <nav className="flex gap-7 border-t border-[#EFE2DC] px-10">
          <button
            type="button"
            onClick={() => navigate("/locales")}
            className="cursor-pointer px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
          >
            Locales
          </button>

          <button
            type="button"
            onClick={() => navigate("/mis-pedidos")}
            className="cursor-pointer px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
          >
            Mis pedidos
          </button>

          <span className="px-1 py-3 text-xs text-[#7C6960]">
            Mis calificaciones
          </span>

          <button
            type="button"
            onClick={() => navigate("/mi-cuenta")}
            className="cursor-pointer px-1 py-3 text-xs text-[#7C6960] hover:text-[#D6402F]"
          >
            Mi cuenta
          </button>

          <span className="border-b-2 border-[#D6402F] px-2 py-3 text-xs font-semibold text-[#D6402F]">
            Carrito
          </span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-6">
        {/*CARRITO VACÍO */}
        {cargando && <p className="text-center text-[#7C6960]">Cargando carrito...</p>}
        {error && <p role="alert" className="mb-3 text-sm text-[#D6402F]">{error}</p>}
        {errorCatalogo && <p role="alert" className="mb-3 text-sm text-[#D6402F]">{errorCatalogo}</p>}
        {!cargando && !error && !hayItems && (
          <div>
            <div className="rounded-2xl border border-[#EFE2DC] bg-white px-6 py-12 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEAE7]">
                <div className="h-6 w-6 rounded-sm border-2 border-[#D6402F]" />
              </div>
              <h1 className="text-2xl font-bold">Tu carrito está vacío</h1>
              <p className="mx-auto mt-3 max-w-md text-sm text-[#7C6960]">
                Elige un local abierto y agrega tu primer producto para pedir con
                anticipación y recogerlo sin hacer cola.
              </p>
              <button
                type="button"
                onClick={() => navigate("/locales")}
                className="mt-6 cursor-pointer rounded-lg bg-[#D6402F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#AB3024] active:scale-95"
              >
                Ver locales 
              </button>
            </div>

            <p className="mb-3 mt-8 text-[10px] font-bold tracking-wider text-[#7C6960]">
              PRODUCTOS SUGERIDOS
            </p>
            <div className="grid gap-3 md:grid-cols-3">
              {favoritos.map((fav) => (
                <div
                  key={fav.producto.id}
                  className="flex items-center gap-3 rounded-xl border border-[#EFE2DC] bg-white p-3"
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md bg-[#FCEAE7]">
                    {fav.producto.imagen && <img src={fav.producto.imagen} alt={fav.producto.nombre} className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{fav.producto.nombre}</p>
                    <p className="text-[11px] text-[#7C6960]">
                      {fav.local.nombre} · S/ {fav.producto.precio.toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => configurarFavorito(fav)}
                    className="cursor-pointer rounded-lg bg-[#D6402F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#AB3024] active:scale-95"
                  >
                    Agregar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/*CARRITO CON PRODUCTOS */}
        {hayItems && (
          <div>
            <p className="mb-3 text-[11px] text-[#7C6960]">
              <span className="cursor-pointer hover:underline" onClick={() => navigate(rutaLocal)}>
                {nombreLocal}
              </span>
              {"  ›  "}
              <span className="font-semibold text-[#261915]">Tu carrito</span>
            </p>

            <div className="grid items-start gap-6 md:grid-cols-[1fr_280px]">
              {/* Lista de productos */}
              <div className="rounded-2xl border border-[#EFE2DC] bg-white p-6">
                <h1 className="text-2xl font-bold">Tu carrito</h1>
                <p className="mt-1 text-[10px] leading-relaxed text-[#7C6960]">
                  {unidades} {unidades === 1 ? "producto" : "productos"} de {nombreLocal}
                </p>

                <p className="mt-4 rounded-lg bg-[#FCEAE7] px-3 py-2.5 text-xs text-[#261915]">
                  <span className="mr-2 font-bold text-[#D6402F]">i</span>
                  Solo puedes tener productos de un local por carrito.
                </p>

                <div className="mt-4 flex flex-col gap-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center gap-3 rounded-xl border border-[#EFE2DC] bg-[#FFFBF8] p-2.5 ${estaAgotado(item) ? "opacity-70" : ""
                        }`}
                    >
                      <div
                        className="h-14 w-14 shrink-0 overflow-hidden rounded-md"

                      >
                        {item.imagen && (
                          <img src={item.imagen} alt={item.nombre} className="h-full w-full object-cover" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">
                          {item.nombre}
                          {estaAgotado(item) && (
                            <span className="ml-2 rounded-full bg-[#EFE2DC] px-2 py-0.5 text-[9px] font-semibold text-[#7C6960]">
                              Agotado
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#7C6960]">{item.detalle}</p>
                        {item.nota !== "" && (
                          <p className="text-[11px] italic text-[#7C6960]">Nota: {item.nota}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 rounded-lg border border-[#EFE2DC] bg-white px-3 py-1.5 text-sm">
                        <button
                          type="button"
                          onClick={() => { setMensaje(""); cambiarCantidad(item.id, -1); }}
                          disabled={ocupado || item.cantidad <= 1}
                          className="cursor-pointer font-bold text-[#D6402F]"
                        >
                          −
                        </button>
                        <span className="w-4 text-center font-bold">{item.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => { setMensaje(""); cambiarCantidad(item.id, 1); }}
                          disabled={ocupado || estaAgotado(item) || !local?.abierto || item.cantidad >= 50}
                          className="cursor-pointer font-bold text-[#D6402F]"
                        >
                          +
                        </button>
                      </div>

                      <span className="w-20 text-right text-sm font-bold">
                        S/ {item.subtotal.toFixed(2)}
                      </span>

                      <button
                        type="button"
                        onClick={() => { setMensaje(""); quitar(item.id); }}
                        disabled={ocupado}
                        className="cursor-pointer text-xs font-semibold text-[#D6402F] hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate(rutaLocal)}
                    className="cursor-pointer rounded-lg border border-[#EFE2DC] bg-white px-4 py-2.5 text-xs font-semibold hover:bg-[#FCEAE7]"
                  >
                    Seguir agregando
                  </button>
                  <button
                    type="button"
                    onClick={confirmarVaciar}
                    className="cursor-pointer text-xs font-semibold text-[#D6402F] hover:underline"
                  >
                    Vaciar carrito
                  </button>

                </div>
              </div>

              {/* Resumen */}
              <div className="rounded-2xl border border-[#EFE2DC] bg-white p-5">
                <h2 className="text-lg font-bold">Resumen</h2>

                <div className="mt-3 flex flex-col gap-2 text-xs text-[#7C6960]">
                  <p className="flex justify-between">
                    <span>Productos ({unidades})</span>
                    <b className="text-[#261915]">S/ {totalProductos.toFixed(2)}</b>
                  </p>
                  <p className="flex justify-between">
                    <span>Opciones, agregados y empaque</span>
                    <b className="text-[#261915]">S/ {totalAgregados.toFixed(2)}</b>
                  </p>

                </div>

                <div className="mt-4 flex items-end justify-between border-t border-[#EFE2DC] pt-4">
                  <span className="text-xs text-[#7C6960]">Subtotal</span>
                  <span className="text-2xl font-bold">S/ {subtotal.toFixed(2)}</span>
                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-[#7C6960]">
                  El pago se realiza en el punto de recojo. En el siguiente paso eliges la hora.
                </p>

                {local?.abierto === false && <p className="mt-3 text-xs font-semibold text-[#B4322B]">El local está cerrado. Puedes conservar o quitar tus productos.</p>}
                <button
                  type="button"
                  onClick={continuarPedido}
                  disabled={ocupado || cargandoAlternativas}
                  className="mt-4 w-full cursor-pointer rounded-lg bg-[#D6402F] py-3 text-sm font-semibold text-white hover:bg-[#AB3024] active:scale-95"
                >
                  Elegir hora de recojo
                </button>

                {mensaje !== "" && (
                  <p className="mt-2 text-[11px] font-semibold text-[#D6402F]">{mensaje}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Pie de página */}
      <footer className="flex flex-wrap items-center gap-6 bg-[#261915] px-9 py-4 text-[11px] text-white">
        <strong>Campus Pide</strong>
        <span>Locales</span>
        <span>Cómo funciona</span>
        <span>Términos del servicio</span>
        <span>campuspide@ulima.edu.pe</span>
        <span className="ml-auto text-[#A8978F]">© Universidad de Lima</span>
      </footer>
      {/* Ventana de producto agotado*/}
      {mostrarAgotado && itemAgotado !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3 py-4"
          onClick={() => setMostrarAgotado(false)}
        >
          <div
            className="w-full max-w-149.5 rounded-xl border border-[#DED0CA] bg-white px-4.25 pb-4.25 pt-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-2.25">
              <div className="flex h-7.75 w-7.75 shrink-0 items-center justify-center rounded-full bg-[#FFF2DA] text-[17px] font-bold text-[#B77D18]">!</div>
              <div className="min-w-0 pt-px">
                <h2 className="text-[14px] font-bold leading-4.75 text-[#261915]">{agotados.length === 1 ? "Un producto de tu carrito se agotó" : `${agotados.length} productos de tu carrito se agotaron`}</h2>
                <p className="mt-0.75 text-[10px] leading-3.75 text-[#7C6960]">
                  {itemAgotado.local} marcó «{itemAgotado.nombre}» como agotado. Quítalo o reemplázalo para continuar con tu pedido.
                </p>
              </div>
            </div>

            <div className="mt-2.75 flex min-h-14.75 items-center gap-2.25 rounded-[11px] border border-[#F0E5DF] bg-[#FFFBF9] px-2.25 py-1.75">
              <div className="h-10.25 w-10.25 shrink-0 overflow-hidden rounded-lg bg-[#FCEAE7]">
                {itemAgotado.imagen && <img src={itemAgotado.imagen} alt={itemAgotado.nombre} className="h-full w-full object-cover opacity-60" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold leading-4 text-[#7C6960]">{itemAgotado.nombre}</p>
                <p className="text-[10px] leading-3.5 text-[#A08D84]">
                  {itemAgotado.cantidad} {itemAgotado.cantidad === 1 ? "unidad" : "unidades"} · S/ {itemAgotado.subtotal.toFixed(2)}
                </p>
              </div>
              <span className="rounded-full bg-[#F3ECE8] px-2.25 py-0.75 text-[9px] font-semibold text-[#8B7971]">Agotado</span>
            </div>

            {cargandoAlternativas ? <p className="mt-4 text-xs text-[#7C6960]">Buscando alternativas...</p> : opciones.length > 0 ? (
              <div>
                <p className="mb-1.25 mt-2.5 text-[9px] font-bold tracking-[0.07em] text-[#7C6960]">REEMPLAZAR POR</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {opciones.map((opcion, indice) => (
                    <button
                      key={opcion.id}
                      type="button"
                      onClick={() => setPosicion(indice)}
                      className={`flex min-h-11.75 cursor-pointer items-center gap-2.25 rounded-[9px] border px-2 py-1.75 text-left transition-colors ${seleccionado === indice
                        ? "border-[#D6402F] bg-[#FCEAE7] ring-1 ring-[#D6402F]"
                        : "border-[#EFE2DC] bg-white hover:bg-[#FFFBF8]"
                        }`}
                    >
                      <div className="h-7.75 w-7.75 shrink-0 overflow-hidden rounded-[7px] bg-[#FCEAE7]">
                        {opcion.imagen && <img src={opcion.imagen} alt={opcion.nombre} className="h-full w-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold leading-3.25 text-[#261915]">{opcion.nombre}</p>
                        <p className={`mt-0.5 text-[10px] font-bold leading-3.25 ${seleccionado === indice ? "text-[#D6402F]" : "text-[#261915]"}`}>
                          S/ {opcion.precio.toFixed(2)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#7C6960]">No hay otros productos disponibles para reemplazarlo.</p>
            )}

            {(error || errorCatalogo) && <p role="alert" className="mt-2 text-xs text-[#D6402F]">{error || errorCatalogo}</p>}
            <div className="mt-3.25 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={quitarAgotado}
                disabled={ocupado}
                className="cursor-pointer rounded-lg border border-[#EFE2DC] bg-white px-3.25 py-2.25 text-[10px] font-semibold text-[#261915] hover:bg-[#FCEAE7]"
              >
                Quitar del carrito
              </button>
              {!cargandoAlternativas && opciones.length > 0 && (
                <button
                  type="button"
                  onClick={reemplazarAgotado}
                  disabled={ocupado}
                  className="cursor-pointer rounded-lg bg-[#D6402F] px-3.75 py-2.25 text-[10px] font-semibold text-white hover:bg-[#AB3024]"
                >
                  Configurar reemplazo
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {mostrarVaciar && (
        <Confirmacion
          titulo="¿Vaciar carrito?"
          mensaje="Se eliminarán todos los productos de tu carrito. Esta acción no se puede deshacer."
          textoConfirmar="Sí, vaciar carrito"
          ocupado={ocupado}
          error={error}
          onCancelar={() => setMostrarVaciar(false)}
          onConfirmar={async () => {
            if (!await vaciar()) return;
            setMostrarVaciar(false);
            setMensaje("");
            setMostrarAgotado(false);
            setPosicion(0);
          }}
        />
      )}
    </div>
  );
}
