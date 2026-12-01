import { useState } from "react";
import { useNavigate } from "react-router";
import { useCarta } from "../useCarta.js";
import { useTituloPagina } from "../../../hooks/useTituloPagina.js";
import { contar } from "../../../shared/utils/formato.js";
import { leerImagen } from "../../../shared/utils/imagenes.js";
import { hayErrores, MAX_DESCRIPCION_LOCAL, validarPerfil } from "../validaciones.js";
import Campo from "../../../shared/components/Campo.jsx";
import ConfirmDialog from "../../../shared/components/ConfirmDialog.jsx";
import EncabezadoPagina from "../../../shared/components/EncabezadoPagina.jsx";
import Imagen from "../../../shared/components/Imagen.jsx";

const MAX_FOTOS = 6;

// Mockup 2.1 — Perfil del local (edición).
export default function EditarPerfil() {
  useTituloPagina("Editar perfil");
  const { local, actualizarPerfil } = useCarta();
  const navigate = useNavigate();

  // Destructuring (S4): se toman solo los campos editables del local.
  const [inicial] = useState(() => {
    const { nombre, ubicacion, descripcion, correoContacto, telefono, logoUrl, fotos } = local;
    // Si aún no hay correo de contacto, se propone el correo de la cuenta del local.
    return { nombre, ubicacion, descripcion, correoContacto: correoContacto || local.correo, telefono, logoUrl, fotos };
  });
  const [form, setForm] = useState(inicial);
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [errorImagen, setErrorImagen] = useState(null);
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const [guardando, setGuardando] = useState(false); // mientras espera la respuesta de la API

  const errores = intentoGuardar ? validarPerfil(form) : {};
  const cantidadErrores = Object.keys(errores).length;
  const hayCambios = JSON.stringify(form) !== JSON.stringify(inicial);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setForm({ ...form, [name]: value });
  }

  // Lee la imagen elegida y la pasa a la función "aplicar", que decide dónde guardarla.
  async function conImagen(evento, aplicar) {
    const archivo = evento.target.files[0];
    if (!archivo) return;
    try {
      const { url } = await leerImagen(archivo);
      setErrorImagen(null);
      aplicar(url);
    } catch (error) {
      setErrorImagen(error.message);
    }
  }

  function quitarFoto(url) {
    setForm({ ...form, fotos: form.fotos.filter((f) => f !== url) });
  }

  async function guardar(evento) {
    evento.preventDefault();
    setIntentoGuardar(true);
    if (hayErrores(validarPerfil(form))) return;
    setGuardando(true);
    const actualizado = await actualizarPerfil({
      ...form,
      nombre: form.nombre.trim(),
      ubicacion: form.ubicacion.trim(),
      descripcion: form.descripcion.trim(),
      telefono: form.telefono.replaceAll(" ", ""),
    });
    setGuardando(false);
    // Solo se sale del formulario si la API guardó los cambios; si no, el aviso muestra el error.
    if (actualizado) navigate("/local/perfil");
  }

  function cancelar() {
    if (hayCambios) setConfirmarSalida(true);
    else navigate("/local/perfil");
  }

  return (
    <>
      <EncabezadoPagina migas={["Local", "Perfil del local", "Editar"]} titulo="Editar perfil del local" />

      <form className="tarjeta formulario-perfil" onSubmit={guardar} noValidate>
        <div className="formulario-perfil__campos">
          {cantidadErrores > 0 && (
            <p className="alerta alerta--peligro" role="alert">
              Revisa {contar(cantidadErrores, "campo", "campos")} antes de guardar.
            </p>
          )}

          <div className="rejilla-2">
            <Campo id="nombre" etiqueta="Nombre comercial" error={errores.nombre}>
              <input
                id="nombre"
                name="nombre"
                className="input"
                value={form.nombre}
                onChange={cambiar}
                required
                maxLength={50}
                aria-invalid={Boolean(errores.nombre)}
              />
            </Campo>
            <Campo id="ubicacion" etiqueta="Ubicación en el campus" error={errores.ubicacion}>
              <input
                id="ubicacion"
                name="ubicacion"
                className="input"
                value={form.ubicacion}
                onChange={cambiar}
                required
                maxLength={80}
                aria-invalid={Boolean(errores.ubicacion)}
              />
            </Campo>
          </div>

          <Campo
            id="descripcion"
            etiqueta="Descripción"
            error={errores.descripcion}
            ayuda={`Máximo ${MAX_DESCRIPCION_LOCAL} caracteres. Van ${form.descripcion.length}.`}
          >
            <textarea
              id="descripcion"
              name="descripcion"
              className="input input--area"
              rows={4}
              value={form.descripcion}
              onChange={cambiar}
              maxLength={MAX_DESCRIPCION_LOCAL}
              aria-invalid={Boolean(errores.descripcion)}
            />
          </Campo>

          <div className="rejilla-2">
            <Campo id="correoContacto" etiqueta="Correo de contacto" error={errores.correoContacto}>
              <input
                id="correoContacto"
                name="correoContacto"
                type="email"
                className="input"
                value={form.correoContacto}
                onChange={cambiar}
                required
                aria-invalid={Boolean(errores.correoContacto)}
              />
            </Campo>
            <Campo id="telefono" etiqueta="Teléfono" error={errores.telefono} ayuda="9 dígitos, empieza con 9.">
              <input
                id="telefono"
                name="telefono"
                type="tel"
                className="input"
                value={form.telefono}
                onChange={cambiar}
                required
                pattern="9[0-9 ]{8,10}"
                aria-invalid={Boolean(errores.telefono)}
              />
            </Campo>
          </div>

          <fieldset className="campo">
            <legend className="campo__etiqueta">Fotografías del local</legend>
            <div className="galeria-editable">
              {form.fotos.map((url, i) => (
                <div key={url} className="galeria-editable__item">
                  <Imagen
                    src={url}
                    alt={`Foto ${i + 1} del local`}
                    etiqueta={i === 0 ? "portada" : "foto"}
                    className="galeria-editable__foto"
                  />
                  <button
                    type="button"
                    className="galeria-editable__quitar"
                    aria-label={`Quitar foto ${i + 1}`}
                    onClick={() => quitarFoto(url)}
                  >
                    ✕
                  </button>
                </div>
              ))}
              {form.fotos.length < MAX_FOTOS && (
                <label className="galeria-editable__agregar">
                  <span aria-hidden="true">+</span>
                  <span className="sr-only">Agregar fotografía</span>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => conImagen(e, (url) => setForm((f) => ({ ...f, fotos: [...f.fotos, url] })))}
                  />
                </label>
              )}
            </div>
            {errorImagen ? (
              <p className="campo__error">{errorImagen}</p>
            ) : (
              <p className="campo__ayuda">La primera foto se usa como portada. Máximo {MAX_FOTOS}.</p>
            )}
          </fieldset>

          <div className="formulario__acciones">
            <button type="button" className="boton boton--terciario" onClick={cancelar}>
              Cancelar
            </button>
            <button type="submit" className="boton boton--primario" disabled={guardando}>
              {guardando ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        </div>

        <aside className="formulario-perfil__lateral">
          <p className="campo__etiqueta">Logotipo</p>
          <Imagen src={form.logoUrl} alt="Logotipo del local" etiqueta="logotipo 1:1" className="formulario-perfil__logo" />
          <label className="boton boton--secundario boton--bloque">
            Cambiar logotipo
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => conImagen(e, (url) => setForm((f) => ({ ...f, logoUrl: url })))}
            />
          </label>
          {hayCambios && <p className="alerta alerta--advertencia">Tienes cambios sin guardar en el perfil.</p>}
        </aside>
      </form>

      {confirmarSalida && (
        <ConfirmDialog
          titulo="¿Salir sin guardar?"
          mensaje="Perderás los cambios que hiciste en el perfil del local."
          textoConfirmar="Sí, salir"
          textoCancelar="Seguir editando"
          onConfirmar={() => navigate("/local/perfil")}
          onCancelar={() => setConfirmarSalida(false)}
        />
      )}
    </>
  );
}
