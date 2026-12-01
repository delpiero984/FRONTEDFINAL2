import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useCarta } from "../useCarta.js";
import { useTituloPagina } from "../../../hooks/useTituloPagina.js";
import { DISPONIBILIDAD } from "../../../shared/utils/estados.js";
import { contar, formatearSoles } from "../../../shared/utils/formato.js";
import { validarCategoria } from "../validaciones.js";
import { BadgeDisponibilidad } from "../../../shared/components/Badge.jsx";
import Campo from "../../../shared/components/Campo.jsx";
import ConfirmDialog from "../../../shared/components/ConfirmDialog.jsx";
import EncabezadoPagina from "../../../shared/components/EncabezadoPagina.jsx";
import EstadoVacio from "../../../shared/components/EstadoVacio.jsx";
import Imagen from "../../../shared/components/Imagen.jsx";
import Modal from "../../../shared/components/Modal.jsx";
import Paginacion from "../../../shared/components/Paginacion.jsx";

const PRODUCTOS_POR_PAGINA = 5;

// Mockup 2.3 — Mi carta: categorías a la izquierda y productos de la categoría activa.
export default function MiCarta() {
  useTituloPagina("Mi carta");
  const { categorias, productos, crearCategoria, renombrarCategoria, eliminarCategoria, eliminarProducto } = useCarta();
  const [parametros, setParametros] = useSearchParams();
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("todas");
  const [pagina, setPagina] = useState(1);
  const [categoriaEnEdicion, setCategoriaEnEdicion] = useState(null); // { id, nombre } o null
  const [categoriaPorEliminar, setCategoriaPorEliminar] = useState(null);
  const [productoPorQuitar, setProductoPorQuitar] = useState(null);

  // La categoría activa vive en la URL (?categoria=2) para volver a ella desde el formulario de producto.
  const activa = categorias.find((c) => c.id === Number(parametros.get("categoria"))) ?? categorias[0];
  const productosEn = (categoriaId) => productos.filter((p) => p.categoriaId === categoriaId);
  const agotados = productos.filter((p) => p.disponibilidad === "agotado").length;

  // Con texto se busca en toda la carta; sin texto, solo en la categoría activa.
  const texto = busqueda.trim().toLowerCase();
  const hayFiltros = texto !== "" || filtro !== "todas";
  const visibles = productos.filter((p) => {
    const coincideTexto = texto
      ? `${p.nombre} ${p.descripcion}`.toLowerCase().includes(texto)
      : p.categoriaId === activa?.id;
    const coincideFiltro = filtro === "todas" || p.disponibilidad === filtro;
    return coincideTexto && coincideFiltro;
  });

  // Paginación con slice (S4): solo se muestran los productos de la página actual.
  const totalPaginas = Math.max(1, Math.ceil(visibles.length / PRODUCTOS_POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
  const productosDePagina = visibles.slice(inicio, inicio + PRODUCTOS_POR_PAGINA);

  function elegirCategoria(id) {
    setParametros({ categoria: String(id) });
    setBusqueda("");
    setPagina(1);
  }

  function limpiarFiltros() {
    setBusqueda("");
    setFiltro("todas");
    setPagina(1);
  }

  // Las acciones de useCarta son async: se espera la respuesta de la API antes de cerrar el modal.
  async function guardarCategoria(nombre) {
    if (categoriaEnEdicion.id) {
      const renombrada = await renombrarCategoria(categoriaEnEdicion.id, nombre);
      if (renombrada) setCategoriaEnEdicion(null);
    } else {
      const nueva = await crearCategoria(nombre);
      if (nueva) {
        elegirCategoria(nueva.id);
        setCategoriaEnEdicion(null);
      }
    }
  }

  async function confirmarEliminarCategoria() {
    const eliminada = await eliminarCategoria(categoriaPorEliminar.id);
    setCategoriaPorEliminar(null);
    if (eliminada) setParametros({});
  }

  function confirmarQuitarProducto() {
    eliminarProducto(productoPorQuitar);
    setProductoPorQuitar(null);
  }

  const rutaNuevoProducto = `/local/carta/productos/nuevo${activa ? `?categoria=${activa.id}` : ""}`;

  return (
    <>
      <EncabezadoPagina
        migas={["Carta", "Mi carta", activa?.nombre].filter(Boolean)}
        titulo="Mi carta"
        subtitulo={`${contar(productos.length, "producto", "productos")} en ${contar(
          categorias.length,
          "categoría",
          "categorías"
        )} · ${contar(agotados, "agotado", "agotados")} hoy`}
        acciones={
          <>
            <button
              type="button"
              className="boton boton--terciario"
              onClick={() => setCategoriaEnEdicion({ id: null, nombre: "" })}
            >
              Nueva categoría
            </button>
            {activa && (
              <Link to={rutaNuevoProducto} className="boton boton--primario">
                Nuevo producto
              </Link>
            )}
          </>
        }
      />

      {categorias.length === 0 ? (
        <EstadoVacio titulo="Aún no tienes categorías" texto="Crea la primera (por ejemplo, «Desayunos») para armar tu carta.">
          <button
            type="button"
            className="boton boton--primario"
            onClick={() => setCategoriaEnEdicion({ id: null, nombre: "" })}
          >
            Crear categoría
          </button>
        </EstadoVacio>
      ) : (
        <div className="carta">
          <aside className="carta__categorias">
            <ul className="lista-categorias">
              {categorias.map((c) => {
                const esActiva = c.id === activa.id && !texto;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={`categoria ${esActiva ? "categoria--activa" : ""}`}
                      aria-current={esActiva ? "true" : undefined}
                      onClick={() => elegirCategoria(c.id)}
                    >
                      <span>{c.nombre}</span>
                      <span className="categoria__cantidad">{productosEn(c.id).length}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="carta__acciones-categoria">
              <button
                type="button"
                className="enlace"
                onClick={() => setCategoriaEnEdicion({ id: activa.id, nombre: activa.nombre })}
              >
                Renombrar «{activa.nombre}»
              </button>
              <button
                type="button"
                className="enlace enlace--peligro"
                disabled={productosEn(activa.id).length > 0}
                title={productosEn(activa.id).length > 0 ? "Solo se pueden eliminar categorías vacías" : undefined}
                onClick={() => setCategoriaPorEliminar(activa)}
              >
                Eliminar categoría
              </button>
            </div>
          </aside>

          <section className="carta__productos" aria-label="Productos">
            <div className="filtros">
              <input
                type="search"
                className="input filtros__busqueda"
                placeholder="Buscar producto en mi carta…"
                aria-label="Buscar producto en mi carta"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPagina(1);
                }}
              />
              <select
                className="input filtros__select"
                aria-label="Filtrar por disponibilidad"
                value={filtro}
                onChange={(e) => {
                  setFiltro(e.target.value);
                  setPagina(1);
                }}
              >
                <option value="todas">Disponibilidad: todas</option>
                {Object.entries(DISPONIBILIDAD).map(([valor, nombre]) => (
                  <option key={valor} value={valor}>
                    {nombre}
                  </option>
                ))}
              </select>
            </div>

            {texto && <p className="texto-tenue">Resultados para «{busqueda.trim()}» en toda la carta</p>}

            {visibles.length > 0 ? (
              <>
                <ul className="lista-productos">
                  {productosDePagina.map((p) => (
                    <FilaProducto key={p.id} producto={p} onQuitar={setProductoPorQuitar} />
                  ))}
                </ul>
                <div className="carta__pie">
                  <p className="texto-tenue">
                    Mostrando {inicio + 1} a {inicio + productosDePagina.length} de{" "}
                    {contar(visibles.length, "producto", "productos")}
                  </p>
                  <Paginacion pagina={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
                </div>
              </>
            ) : hayFiltros ? (
              <EstadoVacio
                icono="?"
                titulo="Ningún producto coincide con tu búsqueda"
                texto="Prueba con otro término o cambia el filtro de disponibilidad."
              >
                <button type="button" className="boton boton--secundario" onClick={limpiarFiltros}>
                  Limpiar filtros
                </button>
              </EstadoVacio>
            ) : (
              <EstadoVacio
                titulo={`La categoría «${activa.nombre}» aún no tiene productos`}
                texto="Agrega el primero para que aparezca en la carta que ve el comensal."
              >
                <Link to={rutaNuevoProducto} className="boton boton--primario">
                  Agregar producto a {activa.nombre}
                </Link>
              </EstadoVacio>
            )}
          </section>
        </div>
      )}

      {categoriaEnEdicion && (
        <FormularioCategoria
          inicial={categoriaEnEdicion}
          categorias={categorias}
          onGuardar={guardarCategoria}
          onCerrar={() => setCategoriaEnEdicion(null)}
        />
      )}

      {categoriaPorEliminar && (
        <ConfirmDialog
          titulo={`¿Eliminar la categoría «${categoriaPorEliminar.nombre}»?`}
          mensaje="Dejará de aparecer en tu carta. Esta acción no se puede deshacer."
          textoConfirmar="Sí, eliminar"
          onConfirmar={confirmarEliminarCategoria}
          onCancelar={() => setCategoriaPorEliminar(null)}
        />
      )}

      {productoPorQuitar && (
        <ConfirmDialog
          titulo={`¿Quitar «${productoPorQuitar.nombre}» de tu carta?`}
          mensaje="Se eliminará de la carta; los pedidos anteriores conservan su detalle. Si solo se terminó por hoy, mejor márcalo como agotado."
          textoConfirmar="Sí, quitar"
          onConfirmar={confirmarQuitarProducto}
          onCancelar={() => setProductoPorQuitar(null)}
        />
      )}
    </>
  );
}

// Una fila de la lista de productos. Recibe el producto y qué hacer al pulsar "Quitar" (props).
function FilaProducto({ producto, onQuitar }) {
  const grupos = producto.gruposOpciones.length;
  const detalle = [
    producto.descripcion,
    `${producto.tiempoPreparacionMin} min`,
    grupos > 0 && contar(grupos, "grupo de opciones", "grupos de opciones"),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className={`fila-producto ${producto.disponibilidad !== "disponible" ? "fila-producto--atenuada" : ""}`}>
      <Imagen src={producto.fotoUrl} alt={producto.nombre} etiqueta="foto" className="fila-producto__foto" />
      <div className="fila-producto__info">
        <h3 className="fila-producto__nombre">{producto.nombre}</h3>
        <p className="fila-producto__detalle">{detalle}</p>
      </div>
      <BadgeDisponibilidad valor={producto.disponibilidad} />
      <span className="fila-producto__precio">{formatearSoles(producto.precioCent)}</span>
      <div className="fila-producto__acciones">
        <Link to={`/local/carta/productos/${producto.id}`} className="enlace">
          Editar
        </Link>
        <button type="button" className="enlace enlace--peligro" onClick={() => onQuitar(producto)}>
          Quitar
        </button>
      </div>
    </li>
  );
}

// Modal para crear o renombrar una categoría (formulario controlado).
function FormularioCategoria({ inicial, categorias, onGuardar, onCerrar }) {
  const [nombre, setNombre] = useState(inicial.nombre);
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const error = intentoGuardar ? validarCategoria(nombre, categorias, inicial.id) : null;

  function guardar(evento) {
    evento.preventDefault(); // evita que el formulario recargue la página
    setIntentoGuardar(true);
    if (validarCategoria(nombre, categorias, inicial.id)) return;
    onGuardar(nombre);
  }

  return (
    <Modal titulo={inicial.id ? "Renombrar categoría" : "Nueva categoría"} onCerrar={onCerrar}>
      <form onSubmit={guardar} noValidate>
        <Campo id="nombre-categoria" etiqueta="Nombre de la categoría" error={error}>
          <input
            id="nombre-categoria"
            className="input"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            maxLength={40}
            aria-invalid={Boolean(error)}
            autoFocus
          />
        </Campo>
        <div className="modal__acciones">
          <button type="button" className="boton boton--terciario" onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" className="boton boton--primario">
            Guardar
          </button>
        </div>
      </form>
    </Modal>
  );
}
