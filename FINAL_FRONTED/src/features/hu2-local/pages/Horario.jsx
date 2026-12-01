import { useState } from "react";
import { useCarta } from "../useCarta.js";
import { useTituloPagina } from "../../../hooks/useTituloPagina.js";
import { DIAS, generarFranjas, nombreDelDia } from "../../../shared/utils/horario.js";
import { hayErrores, validarHorario } from "../validaciones.js";
import EncabezadoPagina from "../../../shared/components/EncabezadoPagina.jsx";

const HORARIO_POR_DEFECTO = { apertura: "08:00", cierre: "17:00" };

// Describe qué cambió en un día respecto del horario guardado (o null si no cambió nada).
function describirCambio(original, actual) {
  const dia = nombreDelDia(actual.dia).toLowerCase();
  if (original.abierto && !actual.abierto) return `El ${dia} pasará a estar cerrado.`;
  if (!original.abierto && actual.abierto) return `El ${dia} abrirá de ${actual.apertura} a ${actual.cierre}.`;
  const cambios = [];
  if (original.apertura !== actual.apertura) cambios.push(`la apertura del ${dia} de ${original.apertura} a ${actual.apertura}`);
  if (original.cierre !== actual.cierre) cambios.push(`el cierre del ${dia} de ${original.cierre} a ${actual.cierre}`);
  return cambios.length > 0 ? `Cambiaste ${cambios.join(" y ")}.` : null;
}

// Mockup 2.2 — Horario de atención con vista previa de las franjas de recojo.
export default function Horario() {
  useTituloPagina("Horario de atención");
  const { local, guardarHorario } = useCarta();
  const [horario, setHorario] = useState(local.horario);
  const [diaVistaPrevia, setDiaVistaPrevia] = useState(() => local.horario.find((d) => d.abierto)?.dia ?? "lunes");

  // Todo lo siguiente se calcula a partir del estado en cada render.
  const errores = validarHorario(horario);
  const originalDe = (clave) => local.horario.find((d) => d.dia === clave);
  const cambios = horario.map((d) => describirCambio(originalDe(d.dia), d)).filter(Boolean);
  const hayCambios = cambios.length > 0;
  const diaPrevia = horario.find((d) => d.dia === diaVistaPrevia);
  const franjas = errores[diaVistaPrevia] ? [] : generarFranjas(diaPrevia);

  function actualizarDia(clave, cambiosDelDia) {
    setHorario(horario.map((d) => (d.dia === clave ? { ...d, ...cambiosDelDia } : d)));
    setDiaVistaPrevia(clave);
  }

  function alternarDia(dia) {
    if (dia.abierto) {
      actualizarDia(dia.dia, { abierto: false, apertura: null, cierre: null });
    } else {
      const original = originalDe(dia.dia);
      const horas = original.abierto ? { apertura: original.apertura, cierre: original.cierre } : HORARIO_POR_DEFECTO;
      actualizarDia(dia.dia, { abierto: true, ...horas });
    }
  }

  return (
    <>
      <EncabezadoPagina
        migas={["Local", "Horario de atención"]}
        titulo="Horario de atención"
        subtitulo="Las franjas de recojo se generan cada 30 minutos dentro de tu horario."
        acciones={
          <>
            <button
              type="button"
              className="boton boton--terciario"
              disabled={!hayCambios}
              onClick={() => setHorario(local.horario)}
            >
              Descartar
            </button>
            <button
              type="button"
              className="boton boton--primario"
              disabled={!hayCambios || hayErrores(errores)}
              onClick={() => guardarHorario(horario)}
            >
              Guardar horario
            </button>
          </>
        }
      />

      <div className="horario">
        <section className="tarjeta tarjeta--tabla" aria-label="Horario por día">
          <div className="tabla-contenedor">
            <table className="tabla tabla--horario">
              <thead>
                <tr>
                  <th scope="col">Día</th>
                  <th scope="col">Apertura</th>
                  <th scope="col">Cierre</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                {DIAS.map(({ clave, nombre }) => {
                  const dia = horario.find((d) => d.dia === clave);
                  const original = originalDe(clave);
                  const error = errores[clave];
                  return (
                    <tr key={clave} className={dia.abierto ? "" : "tabla__fila--apagada"}>
                      <th scope="row">
                        <button type="button" className="enlace-dia" onClick={() => setDiaVistaPrevia(clave)}>
                          {nombre}
                        </button>
                      </th>
                      {["apertura", "cierre"].map((campo) => (
                        <td key={campo}>
                          <input
                            type="time"
                            step={1800}
                            className={`input ${dia.abierto && dia[campo] !== original[campo] ? "input--cambiado" : ""}`}
                            aria-label={`${campo === "apertura" ? "Apertura" : "Cierre"} del ${nombre.toLowerCase()}`}
                            value={dia[campo] ?? ""}
                            disabled={!dia.abierto}
                            aria-invalid={Boolean(error)}
                            onChange={(e) => actualizarDia(clave, { [campo]: e.target.value })}
                          />
                        </td>
                      ))}
                      <td>
                        <label className="interruptor-etiqueta">
                          <input
                            type="checkbox"
                            className="interruptor interruptor--verde"
                            role="switch"
                            checked={dia.abierto}
                            aria-label={`${nombre} abierto`}
                            onChange={() => alternarDia(dia)}
                          />
                          {dia.abierto ? "Abierto" : "Cerrado"}
                        </label>
                        {error && <p className="campo__error">{error}</p>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="tarjeta vista-franjas" aria-live="polite">
          <p className="campo__etiqueta">Vista previa · franjas del {nombreDelDia(diaVistaPrevia).toLowerCase()}</p>
          {franjas.length > 0 ? (
            <>
              <ul className="franjas">
                {franjas.map((franja) => (
                  <li key={franja} className="franja">
                    {franja}
                  </li>
                ))}
              </ul>
              <p className="texto-tenue">
                Se generan {franjas.length} franjas de 30 minutos entre {franjas[0]} y {franjas.at(-1)}. La última es
                30 minutos antes del cierre ({diaPrevia.cierre}).
              </p>
            </>
          ) : (
            <p className="texto-tenue">
              {diaPrevia.abierto ? "Corrige el horario de este día para ver sus franjas." : "Este día el local no atiende."}
            </p>
          )}

          {hayCambios && (
            <div className="alerta alerta--advertencia">
              {cambios.map((cambio) => (
                <p key={cambio}>{cambio}</p>
              ))}
              <p>Los pedidos ya aceptados para franjas posteriores se mantienen.</p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
