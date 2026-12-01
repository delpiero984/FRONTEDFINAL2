import { useState } from "react";
import { Link } from "react-router";
import { useCarta } from "../useCarta.js";
import { useTituloPagina } from "../../../hooks/useTituloPagina.js";
import { ESTADOS_LOCAL } from "../../../shared/utils/estados.js";
import { contar, formatearSoles } from "../../../shared/utils/formato.js";
import ConfirmDialog from "../../../shared/components/ConfirmDialog.jsx";
import EncabezadoPagina from "../../../shared/components/EncabezadoPagina.jsx";
import EstadoVacio from "../../../shared/components/EstadoVacio.jsx";

// Mockup 2.6 — Control rápido de la jornada: estado del local y agotados del día.
export default function Disponibilidad() {
  useTituloPagina("Agotados del día");
  const { local, categorias, productos, pedidosEnCurso, cambiarEstado, cambiarDisponibilidad, restablecerAgotados } =
    useCarta();
  const [confirmarRestablecer, setConfirmarRestablecer] = useState(false);

  // Los retirados ya no están en la carta del día, por eso no se listan.
  const enCarta = productos.filter((p) => p.disponibilidad !== "retirado");
  const agotados = enCarta.filter((p) => p.disponibilidad === "agotado").length;
  const nombreCategoria = (id) => categorias.find((c) => c.id === id)?.nombre ?? "—";

  function confirmar() {
    restablecerAgotados();
    setConfirmarRestablecer(false);
  }

  return (
    <>
      <EncabezadoPagina migas={["Carta", "Agotados del día"]} titulo="Disponibilidad y estado del local" />

      <div className="disponibilidad">
        <section className="tarjeta estado-local" aria-labelledby="titulo-estado">
          <h2 id="titulo-estado" className="tarjeta__titulo">
            Estado del local
          </h2>
          <p className="texto-tenue">Se aplica de inmediato a lo que ve el comensal.</p>

          <div className="estado-local__opciones" role="radiogroup" aria-labelledby="titulo-estado">
            {Object.entries(ESTADOS_LOCAL).map(([clave, estado]) => (
              <label
                key={clave}
                className={`opcion-estado ${local.estado === clave ? `opcion-estado--activa opcion-estado--${clave}` : ""}`}
              >
                <input
                  type="radio"
                  name="estado-local"
                  value={clave}
                  checked={local.estado === clave}
                  onChange={() => cambiarEstado(clave)}
                />
                <span>
                  <strong>{estado.nombre}</strong>
                  <small>{estado.descripcion}</small>
                </span>
              </label>
            ))}
          </div>

          {pedidosEnCurso > 0 && (
            <p className="alerta alerta--advertencia">
              Tienes {contar(pedidosEnCurso, "pedido", "pedidos")} en curso. Suspender la recepción o cerrar no cancela los
              pedidos ya aceptados.
            </p>
          )}
        </section>

        <section className="tarjeta agotados" aria-labelledby="titulo-agotados">
          <header className="agotados__cabecera">
            <div>
              <h2 id="titulo-agotados" className="tarjeta__titulo">
                Agotados del día
              </h2>
              <p className="texto-tenue">
                {agotados} de {contar(enCarta.length, "producto marcado", "productos marcados")} como agotados
              </p>
            </div>
            <button
              type="button"
              className="boton boton--terciario"
              disabled={agotados === 0}
              onClick={() => setConfirmarRestablecer(true)}
            >
              Restablecer todos
            </button>
          </header>

          {enCarta.length === 0 ? (
            <div className="agotados__vacio">
              <EstadoVacio titulo="No hay productos en tu carta" texto="Agrega productos para controlar su disponibilidad del día.">
                <Link to="/local/carta" className="boton boton--primario">
                  Ir a Mi carta
                </Link>
              </EstadoVacio>
            </div>
          ) : (
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Precio</th>
                    <th scope="col">Agotado hoy</th>
                  </tr>
                </thead>
                <tbody>
                  {enCarta.map((p) => {
                    const agotado = p.disponibilidad === "agotado";
                    return (
                      <tr key={p.id} className={agotado ? "tabla__fila--marcada" : ""}>
                        <td>{p.nombre}</td>
                        <td className="texto-tenue">{nombreCategoria(p.categoriaId)}</td>
                        <td className="tabla__precio">{formatearSoles(p.precioCent)}</td>
                        <td>
                          <label className="interruptor-etiqueta">
                            <input
                              type="checkbox"
                              className="interruptor"
                              role="switch"
                              checked={agotado}
                              aria-label={`Marcar ${p.nombre} como agotado hoy`}
                              onChange={() => cambiarDisponibilidad(p, agotado ? "disponible" : "agotado")}
                            />
                            {agotado ? "Sí" : "No"}
                          </label>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {confirmarRestablecer && (
        <ConfirmDialog
          titulo="¿Restablecer todos los agotados?"
          mensaje={`${contar(agotados, "producto volverá", "productos volverán")} a estar disponibles en la carta del comensal.`}
          textoConfirmar="Sí, restablecer"
          onConfirmar={confirmar}
          onCancelar={() => setConfirmarRestablecer(false)}
        />
      )}
    </>
  );
}
