import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useCarta } from "../useCarta.js";
import { useTituloPagina } from "../../../hooks/useTituloPagina.js";
import { DISPONIBILIDAD } from "../../../shared/utils/estados.js";
import { centimosATexto, contar, formatearSoles, solesACentimos } from "../../../shared/utils/formato.js";
import { leerImagen } from "../../../shared/utils/imagenes.js";
import { hayErrores, MAX_DESCRIPCION_PRODUCTO, validarProducto } from "../validaciones.js";
import Campo from "../../../shared/components/Campo.jsx";
import ConfirmDialog from "../../../shared/components/ConfirmDialog.jsx";
import EncabezadoPagina from "../../../shared/components/EncabezadoPagina.jsx";
import Imagen from "../../../shared/components/Imagen.jsx";
import NoEncontrado from "../../../shared/components/NoEncontrado.jsx";

const LADO_MINIMO_FOTO = 800;

// Valores iniciales del formulario: vacíos (nuevo) o los del producto (editar).
// Los números se editan como texto y se convierten al guardar.
function formularioDesde(producto, categoriaPorDefecto) {
  if (!producto) {
    return {
      nombre: "",
      descripcion: "",
      categoriaId: categoriaPorDefecto ?? "",
      precio: "",
      tiempoPreparacionMin: "",
      disponibilidad: "disponible",
      fotoUrl: "",
    };
  }
  return {
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    categoriaId: String(producto.categoriaId),
    precio: centimosATexto(producto.precioCent),
    tiempoPreparacionMin: String(producto.tiempoPreparacionMin),
    disponibilidad: producto.disponibilidad,
    fotoUrl: producto.fotoUrl,
  };
}

// Mockup 2.4 — Nuevo / editar producto, con vista previa de la tarjeta que verá el comensal.
export default function ProductoForm() {
  const { id } = useParams(); // parámetro de la ruta /local/carta/productos/:id
  const [parametros] = useSearchParams();
  const { productos, categorias, crearProducto, actualizarProducto } = useCarta();
  const navigate = useNavigate();

  const producto = id ? productos.find((p) => p.id === Number(id)) : null;
  useTituloPagina(producto ? `Editar ${producto.nombre}` : "Nuevo producto");

  const [inicial] = useState(() => formularioDesde(producto, parametros.get("categoria")));
  const [form, setForm] = useState(inicial);
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [errorFoto, setErrorFoto] = useState(null);
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const [guardando, setGuardando] = useState(false); // mientras espera la respuesta de la API

  if (id && !producto) return <NoEncontrado texto="El producto no existe o ya fue quitado de la carta." />;

  // Los errores se calculan en cada render a partir del formulario (no hace falta otro estado).
  const errores = intentoGuardar ? validarProducto(form) : {};
  if (errorFoto) errores.fotoUrl = errorFoto;
  const cantidadErrores = Object.keys(errores).length;
  const hayCambios = JSON.stringify(form) !== JSON.stringify(inicial);
  const rutaCarta = `/local/carta${form.categoriaId ? `?categoria=${form.categoriaId}` : ""}`;
  const precioVistaPrevia = solesACentimos(form.precio);

  // Un solo manejador para todos los campos: usa el atributo name del input (formulario controlado).
  function cambiar(evento) {
    const { name, value } = evento.target;
    setForm({ ...form, [name]: value });
  }

  async function elegirFoto(evento) {
    const archivo = evento.target.files[0];
    if (!archivo) return;
    try {
      const { url, ancho, alto } = await leerImagen(archivo);
      if (ancho < LADO_MINIMO_FOTO || alto < LADO_MINIMO_FOTO) {
        setErrorFoto(`La imagen debe medir al menos 800 × 800 px (la elegida mide ${ancho} × ${alto}).`);
        return;
      }
      setErrorFoto(null);
      setForm((anterior) => ({ ...anterior, fotoUrl: url }));
    } catch (error) {
      setErrorFoto(error.message);
    }
  }

  async function guardar(evento) {
    evento.preventDefault();
    setIntentoGuardar(true);
    if (hayErrores(validarProducto(form)) || errorFoto) return;

    const datos = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      categoriaId: Number(form.categoriaId),
      precioCent: solesACentimos(form.precio),
      tiempoPreparacionMin: Number(form.tiempoPreparacionMin),
      disponibilidad: form.disponibilidad,
      fotoUrl: form.fotoUrl,
    };
    setGuardando(true);
    const guardado = producto ? await actualizarProducto(producto.id, datos) : await crearProducto(datos);
    setGuardando(false);
    // Solo se vuelve a la carta si la API guardó el producto; si no, el aviso muestra el error.
    if (guardado) navigate(`/local/carta?categoria=${datos.categoriaId}`);
  }

  function cancelar() {
    if (hayCambios) setConfirmarSalida(true);
    else navigate(rutaCarta);
  }

  return (
    <>
      <EncabezadoPagina
        migas={["Carta", "Mi carta", producto ? producto.nombre : "Nuevo producto"]}
        titulo={producto ? "Editar producto" : "Nuevo producto"}
        acciones={
          producto && (
            <Link to={`/local/opciones/${producto.id}`} className="boton boton--secundario">
              Opciones y agregados ({producto.gruposOpciones.length})
            </Link>
          )
        }
      />

      <form className="tarjeta formulario-producto" onSubmit={guardar} noValidate>
        <div className="formulario-producto__campos">
          {intentoGuardar && cantidadErrores > 0 && (
            <p className="alerta alerta--peligro" role="alert">
              Revisa {contar(cantidadErrores, "campo", "campos")} antes de guardar.
            </p>
          )}

          <Campo id="nombre" etiqueta="Nombre del producto" error={errores.nombre}>
            <input
              id="nombre"
              name="nombre"
              className="input"
              value={form.nombre}
              onChange={cambiar}
              required
              maxLength={60}
              aria-invalid={Boolean(errores.nombre)}
            />
          </Campo>

          <Campo
            id="descripcion"
            etiqueta="Descripción"
            error={errores.descripcion}
            ayuda={`Menciona los ingredientes y el tamaño. Máximo ${MAX_DESCRIPCION_PRODUCTO} caracteres. Van ${form.descripcion.length}.`}
          >
            <textarea
              id="descripcion"
              name="descripcion"
              className="input input--area"
              rows={3}
              value={form.descripcion}
              onChange={cambiar}
              maxLength={MAX_DESCRIPCION_PRODUCTO}
              aria-invalid={Boolean(errores.descripcion)}
            />
          </Campo>

          <div className="rejilla-2">
            <Campo id="categoriaId" etiqueta="Categoría" error={errores.categoriaId}>
              <select
                id="categoriaId"
                name="categoriaId"
                className="input"
                value={form.categoriaId}
                onChange={cambiar}
                required
                aria-invalid={Boolean(errores.categoriaId)}
              >
                <option value="">Elige una categoría</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </Campo>

            <Campo id="precio" etiqueta="Precio (S/)" error={errores.precio} ayuda="Entre S/ 3.50 y S/ 18.00.">
              <input
                id="precio"
                name="precio"
                type="number"
                min={3.5}
                max={18}
                step={0.01}
                className="input"
                placeholder="0.00"
                value={form.precio}
                onChange={cambiar}
                required
                aria-invalid={Boolean(errores.precio)}
              />
            </Campo>

            <Campo id="tiempoPreparacionMin" etiqueta="Tiempo de preparación (min)" error={errores.tiempoPreparacionMin}>
              <input
                id="tiempoPreparacionMin"
                name="tiempoPreparacionMin"
                type="number"
                min={1}
                step={1}
                className="input"
                value={form.tiempoPreparacionMin}
                onChange={cambiar}
                required
                aria-invalid={Boolean(errores.tiempoPreparacionMin)}
              />
            </Campo>

            <Campo id="disponibilidad" etiqueta="Disponibilidad">
              <select id="disponibilidad" name="disponibilidad" className="input" value={form.disponibilidad} onChange={cambiar}>
                {Object.entries(DISPONIBILIDAD).map(([valor, nombre]) => (
                  <option key={valor} value={valor}>
                    {nombre}
                  </option>
                ))}
              </select>
            </Campo>
          </div>

          <Campo
            id="foto"
            etiqueta="Fotografía del producto"
            error={errores.fotoUrl}
            ayuda="Cuadrada, mínimo 800 × 800 px. La imagen manda en la tarjeta."
          >
            <div className="selector-foto">
              <Imagen src={form.fotoUrl} alt="Fotografía del producto" etiqueta="foto 1:1" className="selector-foto__vista" />
              <label className="boton boton--secundario">
                {form.fotoUrl ? "Cambiar fotografía" : "Subir fotografía"}
                <input id="foto" type="file" accept="image/*" hidden onChange={elegirFoto} />
              </label>
            </div>
          </Campo>

          <div className="formulario__acciones">
            <button type="button" className="boton boton--terciario" onClick={cancelar}>
              Cancelar
            </button>
            <button type="submit" className="boton boton--primario" disabled={guardando}>
              {guardando ? "Guardando…" : "Guardar producto"}
            </button>
          </div>
        </div>

        <aside className="formulario-producto__vista-previa" aria-label="Vista previa">
          <p className="campo__etiqueta">Vista previa del comensal</p>
          <article className={`tarjeta-producto ${form.disponibilidad !== "disponible" ? "tarjeta-producto--atenuada" : ""}`}>
            <Imagen src={form.fotoUrl} alt="" etiqueta="foto 1:1" className="tarjeta-producto__foto" />
            <div className="tarjeta-producto__cuerpo">
              <h3 className="tarjeta-producto__nombre">{form.nombre || "Nombre del producto"}</h3>
              <p className="tarjeta-producto__descripcion">{form.descripcion || "Descripción del producto."}</p>
              <div className="tarjeta-producto__pie">
                <span className="tarjeta-producto__precio">
                  {formatearSoles(Number.isNaN(precioVistaPrevia) ? 0 : precioVistaPrevia)}
                </span>
                <span className="boton boton--primario boton--chico" aria-hidden="true">
                  {form.disponibilidad === "disponible" ? "Agregar" : "Agotado"}
                </span>
              </div>
            </div>
          </article>
          <p className="texto-tenue">Así se verá la tarjeta en la carta del local.</p>
        </aside>
      </form>

      {confirmarSalida && (
        <ConfirmDialog
          titulo="¿Salir sin guardar?"
          mensaje="Perderás los cambios que hiciste en este producto."
          textoConfirmar="Sí, salir"
          textoCancelar="Seguir editando"
          onConfirmar={() => navigate(rutaCarta)}
          onCancelar={() => setConfirmarSalida(false)}
        />
      )}
    </>
  );
}
