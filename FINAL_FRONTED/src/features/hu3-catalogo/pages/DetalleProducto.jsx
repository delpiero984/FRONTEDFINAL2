import { useNombreUsuario } from "../../../hooks/useNombreUsuario.js";
import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import BotonCarrito from "../components/BotonCarrito";
import { textoHorario } from "../utils/horarioLocal.js";
import BuscarCatalogo from "../components/BuscarCatalogo";
import Confirmacion from "../components/Confirmacion";
import { useCarrito } from "../context/useCarrito.js";


function textoPrecio(precio) {
  if (precio === 0) return "Sin costo";
  return "+ S/ " + precio.toFixed(2);
}

export default function DetalleProducto() {
  const navigate = useNavigate();
  const ubicacion = useLocation();
  const datos = ubicacion.state;
  const { id } = useParams();
  const { consultarAPI, rutaDelLocal } = useCarrito();
  const productoId = Number(id ?? datos?.producto?.id);
  const idValido = Number.isInteger(productoId) && productoId > 0;
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!idValido) return;
    let activo = true;
    let consulta = 0;

    async function obtenerProducto(inicial = false) {
      const numero = ++consulta;
      if (inicial === true) setCargando(true);
      try {
        const resultado = await consultarAPI(`/catalogo/productos/${productoId}`);
        // Compatibilidad con el GET anterior, que no incluía el local.
        if (!resultado.local) resultado.local = await consultarAPI(`/catalogo/locales/${resultado.localId}`);
        if (activo && numero === consulta) { setProducto(resultado); setError(""); }
      } catch (error) {
        if (activo && numero === consulta) setError(error.message);
      } finally {
        if (activo && numero === consulta) setCargando(false);
      }
    }

    obtenerProducto(true);
    window.addEventListener("focus", obtenerProducto);
    return () => { activo = false; window.removeEventListener("focus", obtenerProducto); };
  }, [productoId, idValido, consultarAPI]);

  if (!idValido || error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#FFFBF8] text-[#261915]">
        <p className="text-sm">{error || "No hay ningún producto seleccionado."}</p>
        <button type="button" onClick={() => navigate(datos?.ruta || "/locales")}
          className="rounded-lg bg-[#D6402F] px-4 py-2 text-xs font-semibold text-white">
          Volver a la carta
        </button>
      </div>
    );
  }

  if (cargando || producto?.id !== productoId) {
    return <p className="p-8 text-center text-[#7C6960]">Cargando producto...</p>;
  }

  return <DetalleContenido key={producto.id} producto={producto} local={producto.local} rutaCarta={rutaDelLocal(producto.localId)} reemplazarDetalleId={datos?.reemplazarDetalleId} cantidadInicial={datos?.cantidad} />;
}

function DetalleContenido({ producto, local, rutaCarta, reemplazarDetalleId, cantidadInicial }) {
  const navigate = useNavigate();
  const usuarioVisible = useNombreUsuario();
  const { items, agregar, ocupado, cargando, error: errorCarrito } = useCarrito();
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [nota, setNota] = useState("");
  const [cantidad, setCantidad] = useState(Math.max(1, cantidadInicial || 1));
  const [mensaje, setMensaje] = useState("");
  const [pendiente, setPendiente] = useState(null);
  const grupos = producto.gruposOpciones || [];
  const idsValidos = grupos.flatMap(grupo => grupo.opciones.map(opcion => opcion.id));
  const seleccionValida = seleccionadas.filter(id => idsValidos.includes(id));
  const gruposFaltantes = grupos.filter(grupo => grupo.obligatorio &&
    !grupo.opciones.some(opcion => seleccionadas.includes(opcion.id)));

  function seleccionar(grupo, id) {
    setSeleccionadas(anteriores => {
      if (grupo.multiple) {
        if (anteriores.includes(id)) return anteriores.filter(valor => valor !== id);
        return [...anteriores, id];
      }
      const otras = anteriores.filter(valor => !grupo.opciones.some(opcion => opcion.id === valor));
      return id === null ? otras : [...otras, id];
    });
    setMensaje("");
  }

  let precioExtras = 0;
  let precioEmpaque = 0;
  for (const grupo of grupos) {
    for (const opcion of grupo.opciones) {
      if (seleccionadas.includes(opcion.id)) {
        if (grupo.nombre === "Empaque") precioEmpaque += Number(opcion.precio);
        else precioExtras += Number(opcion.precio);
      }
    }
  }
  const total = (Number(producto.precio) + precioExtras + precioEmpaque) * cantidad;

  async function agregarAlCarrito() {
    if (!producto.disponible || !local.abierto || cantidad > 50 || gruposFaltantes.length > 0) return;

    // Envía los IDs reales y los datos de la selección al contexto.
    const nuevo = {
      productoId: producto.id,
      opciones: [...seleccionValida],
      nombre: producto.nombre,
      local: local.nombre,
      nota: nota.trim(),
      cantidad: cantidad,
    };

    setMensaje("");
    const resultado = await agregar(nuevo, false, reemplazarDetalleId);
    if (resultado === "ok") {
      if (reemplazarDetalleId !== undefined) navigate("/carrito");
      else mostrarMensaje(nuevo);
    } else if (resultado === "confirmar") {
      setPendiente(nuevo);
    }
  }

  function mostrarMensaje(nuevo) {
    setMensaje("Se agregó " + nuevo.cantidad + " × " + nuevo.nombre + " al carrito");
  }

  async function confirmarCambioLocal() {
    if (pendiente === null) return;
    const resultado = await agregar(pendiente, true);
    if (resultado === "ok") {
      mostrarMensaje(pendiente);
      setPendiente(null);
    }
  }

  function mostrarGrupo(grupo) {
    return (
      <div key={grupo.id} className="mb-6">
        <p className="mb-2 text-[10px] font-bold tracking-wider text-[#7C6960]">
          {grupo.nombre.toUpperCase()} · {grupo.obligatorio ? "OBLIGATORIO" : "OPCIONAL"}
        </p>
        {!grupo.multiple && !grupo.obligatorio && (
          <label className="flex cursor-pointer items-center gap-2 py-1.5 text-xs">
            <input type="radio" name={`grupo-${grupo.id}`}
              checked={!grupo.opciones.some(opcion => seleccionadas.includes(opcion.id))}
              onChange={() => seleccionar(grupo, null)} className="accent-[#D6402F]" />
            Ninguna opción
          </label>
        )}
        {grupo.opciones.map(opcion => (
          <label key={opcion.id} className="flex cursor-pointer items-center justify-between py-1.5 text-xs">
            <span className="flex items-center gap-2">
              <input type={grupo.multiple ? "checkbox" : "radio"}
                name={`grupo-${grupo.id}`} checked={seleccionadas.includes(opcion.id)}
                onChange={() => seleccionar(grupo, opcion.id)} className="accent-[#D6402F]" />
              {opcion.nombre}
            </span>
            <span className={Number(opcion.precio) === 0 ? "text-[#7C6960]" : "font-bold"}>
              {textoPrecio(Number(opcion.precio))}
            </span>
          </label>
        ))}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFBF8] font-sans text-[#261915]">
      {/* Barra superior */}
      <header className="border-b border-[#EFE2DC] bg-white">
        <div className="flex flex-wrap items-center gap-3 px-9 py-3">
          <h2
            onClick={() => navigate("/locales")}
            className="mr-1 cursor-pointer text-xl font-bold text-[#D6402F]"
          >
            Campus Pide
          </h2>

          <button
            type="button"
            onClick={() => navigate(rutaCarta)}
            className="rounded-lg border border-[#EFE2DC] bg-white px-3 py-3 text-xs"
          >
            {local.nombre}
          </button>


          <BuscarCatalogo localId={local.id} />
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

        <nav className="flex gap-7 border-t border-[#EFE2DC] px-10">
          <button
            type="button"
            onClick={() => navigate("/locales")}
            className="border-b-2 border-[#D6402F] px-2 py-3 text-xs font-semibold text-[#D6402F]"
          >
            Locales
          </button>
          <span className="px-1 py-3 text-xs text-[#7C6960]">Mis pedidos</span>
          <span className="px-1 py-3 text-xs text-[#7C6960]">Mis calificaciones</span>
          <span className="px-1 py-3 text-xs text-[#7C6960]">Mi cuenta</span>
        </nav>
      </header>

      {/* Contenido */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-6">
        {/* Ruta de navegación */}
        <p className="mb-3 text-[11px] text-[#7C6960]">
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/locales")}>
            Locales
          </span>
          {"  ›  "}
          <span className="cursor-pointer hover:underline" onClick={() => navigate(rutaCarta)}>
            {local.nombre}
          </span>
          {"  ›  "}
          <span className="font-semibold text-[#261915]">{producto.nombre}</span>
        </p>

        <div className="grid gap-8 rounded-2xl border border-[#EFE2DC] bg-white p-6 md:grid-cols-[1fr_1.4fr]">
          {/* Columna izquierda: foto */}
          <div>
            <div
              className="flex aspect-square items-center justify-center overflow-hidden rounded-lg"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, #FCEAE7 0px, #FCEAE7 7px, #F7DFD9 7px, #F7DFD9 14px)",
              }}
            >
              {producto.imagen ? (
                <img
                  src={producto.imagen}
                  alt={producto.nombre}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-mono text-[10px] text-[#7C6960]">
                  foto del producto 1:1
                </span>
              )}
            </div>
            <p className="mt-3 flex flex-wrap gap-4 text-[11px] text-[#7C6960]">
              <span>{local.nombre}</span>
              <span>{producto.tiempoPreparacion} min de preparación</span>
              <span>
                {local.calificacion} ★
                {local.cantidadCalificaciones ? " (" + local.cantidadCalificaciones + ")" : ""}
              </span>
            </p>
          </div>

          {/* Columna derecha: opciones */}
          <div>
            <h1 className="text-3xl font-bold">{producto.nombre}</h1>
            <p className="mt-2 text-sm text-[#7C6960]">{producto.descripcion}</p>

            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {/* Opciones de selección única */}
              <div>
                {grupos.filter(grupo => !grupo.multiple).map(mostrarGrupo)}
              </div>

              {/* Agregados de selección múltiple y nota */}
              <div>
                {grupos.filter(grupo => grupo.multiple).map(mostrarGrupo)}

                <p className="mb-2 text-[10px] font-bold tracking-wider text-[#7C6960]">
                  NOTA PARA EL LOCAL
                </p>
                <textarea
                  value={nota}
                  maxLength={120}
                  onChange={(e) => { setNota(e.target.value); setMensaje(""); }}
                  className="h-20 w-full resize-none rounded-lg border border-[#EFE2DC] p-2 text-xs outline-none focus:border-[#D6402F]"
                />
                <p className="mt-1 text-[10px] text-[#7C6960]">Máximo 120 caracteres.</p>
              </div>
            </div>

            {!local.abierto && <p className="mt-3 text-xs font-semibold text-[#B4322B]">El local está cerrado. {textoHorario(local)}. Puedes consultar el detalle, pero no agregar productos.</p>}
            {!producto.disponible ? (
              <p className="mt-3 text-xs font-semibold text-[#B4322B]">Agotado por hoy</p>
            ) : gruposFaltantes.length > 0 && (
              <p className="mt-3 text-xs text-[#B4322B]">
                Elige: {gruposFaltantes.map(grupo => grupo.nombre).join(", ")} para continuar.
              </p>
            )}

            {cantidad > 50 && <p className="mt-3 text-xs text-[#B4322B]">Reduce la cantidad a 50 unidades o menos para continuar.</p>}
            {/* Cantidad y botones */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#EFE2DC] pt-5">
              <div className="flex items-center gap-4 rounded-lg border border-[#EFE2DC] px-4 py-2.5 text-sm">
                <button
                  type="button"
                  onClick={() => { setCantidad(c => Math.max(1, c - 1)); setMensaje(""); }}
                  disabled={ocupado || cantidad <= 1}
                  className="cursor-pointer font-bold text-[#D6402F]"
                >
                  −
                </button>
                <span className="font-bold">{cantidad}</span>
                <button
                  type="button"
                  onClick={() => { setCantidad(c => Math.min(50, c + 1)); setMensaje(""); }}
                  disabled={ocupado || cantidad >= 50 || !producto.disponible || !local.abierto}
                  className="cursor-pointer font-bold text-[#D6402F]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={agregarAlCarrito}
                disabled={ocupado || cargando || !producto.disponible || !local.abierto || cantidad > 50 || gruposFaltantes.length > 0}
                className="flex-1 cursor-pointer rounded-lg bg-[#D6402F] px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-[#AB3024] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!local.abierto ? "Local cerrado" : producto.disponible ? `${reemplazarDetalleId !== undefined ? "Reemplazar producto" : "Agregar al carrito"} · S/ ${total.toFixed(2)}` : "Agotado por hoy"}
              </button>

              <button
                type="button"
                onClick={() => navigate(rutaCarta)}
                className="cursor-pointer rounded-lg border border-[#EFE2DC] bg-white px-4 py-3 text-sm font-semibold hover:bg-[#FCEAE7]"
              >
                Volver a la carta
              </button>
            </div>

            {errorCarrito && <p role="alert" className="mt-3 text-xs text-[#D6402F]">{errorCarrito}</p>}
            {mensaje !== "" && (
              <p className="mt-3 text-xs font-semibold text-[#D6402F]">
                {mensaje}{" · "}
                <span className="cursor-pointer underline" onClick={() => navigate("/carrito")}>
                  Ver carrito
                </span>
              </p>
            )}
          </div>
        </div>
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
      {pendiente !== null && (
        <Confirmacion
          titulo="¿Cambiar de local?"
          mensaje={`Tu carrito tiene productos de ${items[0]?.local || "otro local"}. Si continúas, se vaciará el carrito y se agregará tu producto de ${pendiente.local}.`}
          textoConfirmar="Cambiar de local"
          onCancelar={() => setPendiente(null)}
          onConfirmar={confirmarCambioLocal}
          ocupado={ocupado}
          error={errorCarrito}
        />
      )}
    </div>
  );
}
