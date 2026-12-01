const PASOS = [
  ["recibido", "Recibido"],
  ["preparacion", "En preparación"],
  ["listo", "Listo"],
  ["entregado", "Entregado"],
];
const ACCION = { recibido: "Preparar", preparacion: "Marcar como listo", listo: "Entregar" };
const ANTERIOR = { preparacion: "recibido", listo: "en preparación" };
const soles = (n) => `S/ ${n.toFixed(2)}`;

export default function DetallePedido({ p, onVolver, onAvanzar, onRetroceder, onRechazar }) {
  // Si el pedido no trae líneas detalladas, se genera un marcador
  const lineas =
    p.lineas ||
    Array.from({ length: p.items }, (_, i) => ({
      cant: 1, nombre: `Producto ${i + 1}`, opciones: "", importe: p.total / p.items,
    }));
  const total = lineas.reduce((s, l) => s + l.importe, 0);
  const c = p.comensal || { nombre: p.cliente, pedidos: 1, noRecogidos: 0, telefono: "—", correo: "—" };
  const iniciales = c.nombre.split(" ").slice(0, 2).map((w) => w[0]).join("");
  const hist = p.historial || {};
  const idx = Math.max(0, PASOS.findIndex(([id]) => id === p.estado));
  const nombreEstado = PASOS[idx][1];

  return (
    <main className="content">
      <div className="breadcrumb">
        Atención › <button className="enlace-bc" onClick={onVolver}>Bandeja del día</button> › {p.id}
      </div>

      <div className="page-head">
        <div>
          <h1>Pedido {p.id}</h1>
          <p>
            Recibido {hist.recibido} · recojo {p.hora} del {p.fecha}
            {p.faltan ? ` · faltan ${p.faltan.replace("min", "minutos")}` : ""}
          </p>
        </div>
        <span className={`chip chip-${p.estado}`}>{nombreEstado}</span>
      </div>

      <div className="detalle-grid">
        <div>
          <div className="panel tabla-card">
            <div className="lineas-head">
              <span>CANT.</span><span>PRODUCTO Y OPCIONES</span><span className="der">IMPORTE</span>
            </div>
            {lineas.map((l, i) => (
              <div key={i} className="linea">
                <span className="cant">{l.cant} ×</span>
                <div>
                  <strong>{l.nombre}</strong>
                  {l.opciones && <div className="ped-meta">{l.opciones}</div>}
                  {l.nota && <span className="nota">Nota del comensal: {l.nota}</span>}
                </div>
                <strong className="der">{soles(l.importe)}</strong>
              </div>
            ))}
            <div className="linea-total">
              <span className="muted">Total a cobrar en el mostrador</span>
              <strong>{soles(total)}</strong>
            </div>
          </div>

          <div className="acciones-detalle">
            {ACCION[p.estado] && (
              <button className="btn btn-listo" onClick={() => onAvanzar(p.id)}>
                {ACCION[p.estado]}
              </button>
            )}
            {ANTERIOR[p.estado] && (
              <button className="btn btn-cancel" onClick={() => onRetroceder(p.id)}>
                Volver a {ANTERIOR[p.estado]}
              </button>
            )}
            {p.estado !== "entregado" && (
              <button className="btn btn-outline-danger" onClick={() => onRechazar(p.id)}>
                Rechazar pedido
              </button>
            )}
          </div>
        </div>

        <aside>
          <div className="panel lateral">
            <h3 className="panel-title">COMENSAL</h3>
            <div className="comensal">
              <span className="avatar grande">{iniciales}</span>
              <div>
                <strong>{c.nombre}</strong>
                <div className="ped-meta">{c.pedidos} pedidos · {c.noRecogidos} no recogidos</div>
              </div>
            </div>
            <div className="ped-meta">{c.telefono}</div>
            <div className="ped-meta">{c.correo}</div>
          </div>

          <div className="panel lateral">
            <h3 className="panel-title">AVANCE DEL ESTADO</h3>
            {PASOS.map(([id, texto], i) => (
              <div key={id} className={`paso ${i < idx ? "hecho" : i === idx ? "actual" : ""}`}>
                <span className="paso-n">{i < idx ? "✓" : i + 1}</span>
                <span className="paso-texto">{texto}</span>
                <span className="ped-meta">{hist[id] || ""}</span>
              </div>
            ))}
            {p.estado === "preparacion" && (
              <div className="aviso-estado">
                Al marcar «listo» el comensal recibe el aviso en su detalle de pedido.
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}