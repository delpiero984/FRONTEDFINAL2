import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { useCarta } from "../useCarta.js";
import { useTituloPagina } from "../../../hooks/useTituloPagina.js";
import { centimosATexto, contar, formatearSoles, solesACentimos } from "../../../shared/utils/formato.js";
import { hayErrores, validarGrupo } from "../validaciones.js";
import Badge from "../../../shared/components/Badge.jsx";
import Campo from "../../../shared/components/Campo.jsx";
import ConfirmDialog from "../../../shared/components/ConfirmDialog.jsx";
import EncabezadoPagina from "../../../shared/components/EncabezadoPagina.jsx";
import EstadoVacio from "../../../shared/components/EstadoVacio.jsx";
import NoEncontrado from "../../../shared/components/NoEncontrado.jsx";

const GRUPO_VACIO = {
  id: null,
  nombre: "",
  tipoSeleccion: "unica",
  obligatorio: false,
  alternativas: [{ clave: "nueva", id: null, nombre: "", precio: "0.00" }],
};

// En el formulario los precios se editan como texto en soles; al guardar pasan a céntimos.
// "clave" es una key estable para la lista (no se usa el índice porque la lista cambia).
const formularioDesde = (grupo) => ({
  ...grupo,
  alternativas: grupo.alternativas.map((a) => ({
    clave: String(a.id),
    id: a.id,
    nombre: a.nombre,
    precio: centimosATexto(a.precioExtraCent),
  })),
});

// Mockup 2.5 — Opciones y agregados de un producto.
export default function Opciones() {
  useTituloPagina("Opciones y agregados");
  const { productoId } = useParams();
  const { productos, guardarGrupo, eliminarGrupo } = useCarta();
  const navigate = useNavigate();
  const [grupoEnEdicion, setGrupoEnEdicion] = useState(GRUPO_VACIO);
  const [grupoPorEliminar, setGrupoPorEliminar] = useState(null);
  // Cambiar la key del editor lo vuelve a montar con el formulario limpio.
  const [versionEditor, setVersionEditor] = useState(0);

  function editarGrupo(grupo) {
    setGrupoEnEdicion(grupo);
    setVersionEditor((n) => n + 1);
  }

  const editables = productos.filter((p) => p.disponibilidad !== "retirado");

  // Sin producto en la URL: redirigir al primero que tenga opciones.
  if (!productoId) {
    const primero = editables.find((p) => p.gruposOpciones.length > 0) ?? editables[0];
    if (!primero) {
      return (
        <EstadoVacio titulo="Aún no tienes productos" texto="Crea un producto para configurar sus opciones.">
          <Link to="/local/carta/productos/nuevo" className="boton boton--primario">
            Nuevo producto
          </Link>
        </EstadoVacio>
      );
    }
    return <Navigate to={`/local/opciones/${primero.id}`} replace />;
  }

  const producto = productos.find((p) => p.id === Number(productoId));
  if (!producto) return <NoEncontrado texto="El producto no existe o ya fue quitado de la carta." />;

  // reduce (S4): suma las alternativas de todos los grupos.
  const totalAlternativas = producto.gruposOpciones.reduce((total, g) => total + g.alternativas.length, 0);

  function cambiarProducto(evento) {
    editarGrupo(GRUPO_VACIO);
    navigate(`/local/opciones/${evento.target.value}`);
  }

  async function guardar(form) {
    const guardado = await guardarGrupo(producto.id, {
      id: form.id,
      nombre: form.nombre.trim(),
      tipoSeleccion: form.tipoSeleccion,
      obligatorio: form.obligatorio,
      alternativas: form.alternativas
        .filter((a) => a.nombre.trim())
        .map((a) => ({ id: a.id, nombre: a.nombre.trim(), precioExtraCent: solesACentimos(a.precio || 0) })),
    });
    if (guardado) editarGrupo(GRUPO_VACIO); // si la API falló, el formulario conserva lo escrito
  }

  async function confirmarEliminar() {
    const grupo = grupoPorEliminar;
    setGrupoPorEliminar(null);
    const eliminado = await eliminarGrupo(producto.id, grupo);
    if (eliminado && grupoEnEdicion.id === grupo.id) editarGrupo(GRUPO_VACIO);
  }

  return (
    <>
      <EncabezadoPagina
        migas={["Carta", "Opciones y agregados", producto.nombre]}
        titulo={`Opciones de «${producto.nombre}»`}
        subtitulo={`${contar(producto.gruposOpciones.length, "grupo de opciones", "grupos de opciones")} · ${contar(
          totalAlternativas,
          "alternativa",
          "alternativas"
        )}`}
        acciones={
          <>
            <label htmlFor="selector-producto" className="sr-only">
              Producto
            </label>
            <select id="selector-producto" className="input" value={producto.id} onChange={cambiarProducto}>
              {editables.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
            <button type="button" className="boton boton--primario" onClick={() => editarGrupo(GRUPO_VACIO)}>
              Nuevo grupo
            </button>
          </>
        }
      />

      <div className="opciones">
        <section className="opciones__grupos" aria-label="Grupos de opciones">
          {producto.gruposOpciones.length === 0 ? (
            <EstadoVacio
              titulo="Este producto aún no tiene opciones"
              texto="Agrega grupos como «Tipo de pan» o «Agregados» para que el comensal personalice su pedido."
            />
          ) : (
            producto.gruposOpciones.map((g) => (
              <article key={g.id} className={`tarjeta grupo ${grupoEnEdicion.id === g.id ? "grupo--editando" : ""}`}>
                <header className="grupo__cabecera">
                  <h2 className="grupo__nombre">{g.nombre}</h2>
                  <Badge tono="primario">{g.tipoSeleccion === "unica" ? "Selección única" : "Selección múltiple"}</Badge>
                  <Badge tono={g.obligatorio ? "primario" : "neutro"}>{g.obligatorio ? "Obligatorio" : "Opcional"}</Badge>
                  <button type="button" className="enlace" onClick={() => editarGrupo(formularioDesde(g))}>
                    Editar
                  </button>
                  <button type="button" className="enlace enlace--peligro" onClick={() => setGrupoPorEliminar(g)}>
                    Eliminar
                  </button>
                </header>
                <ul className="grupo__alternativas">
                  {g.alternativas.map((a) => (
                    <li key={a.id} className="grupo__alternativa">
                      <span>{a.nombre}</span>
                      <span className={a.precioExtraCent === 0 ? "texto-tenue" : "grupo__precio"}>
                        {a.precioExtraCent === 0 ? "Sin costo" : `+ ${formatearSoles(a.precioExtraCent)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))
          )}
          <Link to={`/local/carta/productos/${producto.id}`} className="enlace">
            ← Volver al producto
          </Link>
        </section>

        <EditorGrupo
          key={`${producto.id}-${versionEditor}`}
          inicial={grupoEnEdicion}
          onGuardar={guardar}
          onCancelar={() => editarGrupo(GRUPO_VACIO)}
        />
      </div>

      {grupoPorEliminar && (
        <ConfirmDialog
          titulo={`¿Eliminar el grupo «${grupoPorEliminar.nombre}»?`}
          mensaje="El comensal ya no verá estas opciones al pedir este producto."
          textoConfirmar="Sí, eliminar"
          onConfirmar={confirmarEliminar}
          onCancelar={() => setGrupoPorEliminar(null)}
        />
      )}
    </>
  );
}

// Formulario para crear o editar un grupo de opciones con sus alternativas.
function EditorGrupo({ inicial, onGuardar, onCancelar }) {
  const [form, setForm] = useState(inicial);
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const errores = intentoGuardar ? validarGrupo(form) : {};
  const editando = Boolean(inicial.id);

  // Actualizar una alternativa sin mutar el arreglo: map + spread.
  function cambiarAlternativa(indice, campo, valor) {
    const alternativas = form.alternativas.map((a, i) => (i === indice ? { ...a, [campo]: valor } : a));
    setForm({ ...form, alternativas });
  }

  function agregarAlternativa() {
    const nueva = { clave: crypto.randomUUID(), id: null, nombre: "", precio: "0.00" };
    setForm({ ...form, alternativas: [...form.alternativas, nueva] });
  }

  function quitarAlternativa(indice) {
    setForm({ ...form, alternativas: form.alternativas.filter((_, i) => i !== indice) });
  }

  function guardar(evento) {
    evento.preventDefault();
    setIntentoGuardar(true);
    if (hayErrores(validarGrupo(form))) return;
    onGuardar(form);
  }

  return (
    <form className="tarjeta editor-grupo" onSubmit={guardar} noValidate>
      <p className="campo__etiqueta">{editando ? `Editar grupo «${inicial.nombre}»` : "Nuevo grupo de opciones"}</p>

      <Campo id="nombre-grupo" etiqueta="Nombre del grupo" error={errores.nombre}>
        <input
          id="nombre-grupo"
          className="input"
          placeholder="Ej.: Tamaño"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          required
          maxLength={40}
          aria-invalid={Boolean(errores.nombre)}
        />
      </Campo>

      <fieldset className="campo">
        <legend className="campo__etiqueta">Tipo de selección</legend>
        {[
          ["unica", "Única"],
          ["multiple", "Múltiple"],
        ].map(([valor, texto]) => (
          <label key={valor} className="opcion-radio">
            <input
              type="radio"
              name="tipoSeleccion"
              value={valor}
              checked={form.tipoSeleccion === valor}
              onChange={() => setForm({ ...form, tipoSeleccion: valor })}
            />
            {texto}
          </label>
        ))}
      </fieldset>

      <label className="interruptor-etiqueta">
        <input
          type="checkbox"
          className="interruptor"
          role="switch"
          checked={form.obligatorio}
          onChange={(e) => setForm({ ...form, obligatorio: e.target.checked })}
        />
        Obligatorio para el comensal
      </label>

      <fieldset className="campo">
        <legend className="campo__etiqueta">Alternativas</legend>
        {form.alternativas.map((a, indice) => (
          <div key={a.clave} className="alternativa">
            <input
              className="input"
              placeholder="Nombre"
              aria-label={`Nombre de la alternativa ${indice + 1}`}
              value={a.nombre}
              onChange={(e) => cambiarAlternativa(indice, "nombre", e.target.value)}
            />
            <input
              className="input alternativa__precio"
              type="number"
              min={0}
              step={0.01}
              aria-label={`Precio adicional de la alternativa ${indice + 1} en soles`}
              value={a.precio}
              onChange={(e) => cambiarAlternativa(indice, "precio", e.target.value)}
            />
            <button
              type="button"
              className="boton-icono"
              aria-label={`Quitar alternativa ${indice + 1}`}
              onClick={() => quitarAlternativa(indice)}
              disabled={form.alternativas.length === 1}
            >
              ✕
            </button>
          </div>
        ))}
        {errores.alternativas && <p className="campo__error">{errores.alternativas}</p>}
        <button type="button" className="enlace" onClick={agregarAlternativa}>
          + Agregar alternativa
        </button>
      </fieldset>

      <button type="submit" className="boton boton--primario boton--bloque">
        Guardar grupo
      </button>
      {editando && (
        <button type="button" className="boton boton--terciario boton--bloque" onClick={onCancelar}>
          Cancelar edición
        </button>
      )}
    </form>
  );
}
