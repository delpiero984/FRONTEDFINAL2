import { useState, useEffect } from "react";
import { obtenerResumen } from "../api.js";

const soles = (n) => `S/ ${n.toFixed(2)}`;
const POR_PAGINA = 8;

const CLASE = {
  "Recibido": "chip-recibido",
  "Entregado": "chip-entregado",
  "En preparación": "chip-preparacion",
  "Listo": "chip-listo",
  "Rechazado": "chip-rechazado",
  "Cancelado": "chip-cancelado",
  "No recogido": "chip-norecogido",
};

export default function ResumenDia({ localId, nombreLocal }) {
  const [fecha, setFecha] = useState(null); // null: la API elige la fecha de trabajo
  const [pagina, setPagina] = useState(1);
  const [datos, setDatos] = useState(null); // { fecha, fechas, resumen, filas } que devuelve la API
  const [error, setError] = useState(null);

  // Pide el resumen al cargar y cada vez que cambia la fecha
  useEffect(() => {
    let activo = true; // evita actualizar el estado si el componente ya se desmontó
    obtenerResumen(localId, fecha)
      .then((d) => { if (activo) { setDatos(d); setError(null); } })
      .catch((err) => { if (activo) setError(err.message); });
    return () => { activo = false; };
  }, [localId, fecha]);

  if (!datos) {
    return (
      <main className="content">
        <p>{error ? `No se pudo cargar el resumen: ${error}` : "Cargando…"}</p>
      </main>
    );
  }

  const RESUMEN = datos.resumen;
  const FILAS = datos.filas;
  const ticket = RESUMEN.atendidos ? RESUMEN.totalVendido / RESUMEN.atendidos : 0;

  const paginas = Math.max(1, Math.ceil(FILAS.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas);
  const desde = (actual - 1) * POR_PAGINA;
  const visibles = FILAS.slice(desde, desde + POR_PAGINA);

  const cambiarFecha = (nueva) => {
    setFecha(nueva);
    setPagina(1);
  };

  const exportar = () => {
    const filas = [["Código", "Comensal", "Recojo", "Total", "Estado"],
      ...FILAS.map((f) => [f.id, f.cliente, f.recojo, f.total.toFixed(2), f.estado])];
    const csv = "\uFEFF" + filas.map((r) => r.join(";")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `resumen-${datos.fecha.replaceAll("/", "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="content">
      {error && <div className="msg msg-error" style={{ marginBottom: 12 }}>{error}</div>}
      <div className="breadcrumb">Atención › Resumen del día</div>

      <div className="page-head">
        <div>
          <h1>Resumen del día</h1>
          <p>{nombreLocal} · {datos.fecha}</p>
        </div>
        <div className="filters">
          <select value={datos.fecha} onChange={(e) => cambiarFecha(e.target.value)}>
            {datos.fechas.map((f) => (
              <option key={f} value={f}>Fecha: {f}</option>
            ))}
          </select>
          <button className="btn btn-secondary" onClick={exportar} disabled={FILAS.length === 0}>Exportar listado</button>
        </div>
      </div>

      <section className="kpis">
        <div className="kpi-card">
          <span className="kpi-label">PEDIDOS ATENDIDOS</span>
          <strong className="kpi-value">{RESUMEN.atendidos}</strong>
          <small className="kpi-note neutral">de {RESUMEN.recibidos} recibidos</small>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">CANCELADOS O RECHAZADOS</span>
          <strong className="kpi-value rojo">{RESUMEN.cancelados}</strong>
          <small className="kpi-note neutral">
            {RESUMEN.porAgotado} por agotado · {RESUMEN.porComensal} por el comensal
            {RESUMEN.porOtroMotivo > 0 ? ` · ${RESUMEN.porOtroMotivo} por otro motivo` : ""}
          </small>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">TOTAL VENDIDO</span>
          <strong className="kpi-value verde">{soles(RESUMEN.totalVendido)}</strong>
          <small className="kpi-note neutral">cobrado en el mostrador</small>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">TICKET PROMEDIO</span>
          <strong className="kpi-value">{soles(ticket)}</strong>
          <small className="kpi-note neutral">franja más activa: {RESUMEN.franjaActiva}</small>
        </div>
      </section>

      <div className="panel tabla-card">
        <table className="tabla tabla-users">
          <thead>
            <tr>
              <th>CÓDIGO</th>
              <th>COMENSAL</th>
              <th>RECOJO</th>
              <th className="num">TOTAL</th>
              <th>ESTADO</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && (
              <tr><td colSpan={5} className="muted">No hay pedidos en esta fecha.</td></tr>
            )}
            {visibles.map((f) => (
              <tr key={f.id}>
                <td><strong>{f.id}</strong></td>
                <td>{f.cliente}</td>
                <td className="muted">{f.recojo}</td>
                <td className="num"><strong>{soles(f.total)}</strong></td>
                <td><span className={`chip ${CLASE[f.estado] ?? ""}`}>{f.estado}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tabla-pie">
        <span className="muted">
          {FILAS.length === 0
            ? "Sin pedidos en la jornada"
            : `Mostrando ${desde + 1} a ${desde + visibles.length} de ${FILAS.length} pedidos de la jornada`}
        </span>
        <div className="pag">
          <button onClick={() => setPagina(Math.max(1, actual - 1))} disabled={actual === 1}>‹</button>
          {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
            <button key={n} className={actual === n ? "active" : ""} onClick={() => setPagina(n)}>{n}</button>
          ))}
          <button onClick={() => setPagina(Math.min(paginas, actual + 1))} disabled={actual === paginas}>›</button>
        </div>
      </div>
    </main>
  );
}
