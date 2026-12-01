import { useState } from "react";

const soles = (n) => `S/ ${n.toFixed(2)}`;

// Estados en los que el pedido ya salió de la bandeja y no se puede entregar
const CERRADOS = { rechazado: "rechazado", no_recogido: "marcado como no recogido", cancelado: "cancelado por el comensal" };

export default function EntregaCodigo({ pedidos, fecha, onEntregar, onVerDetalle }) {
  const [texto, setTexto] = useState("");
  const [buscado, setBuscado] = useState(null); // código buscado, ej. "PED-4835"
  const [recien, setRecien] = useState(null);   // pedido que se acaba de entregar

  const buscar = () => {
    const digitos = texto.replace(/\D/g, "");
    setRecien(null);
    setBuscado(digitos ? `PED-${digitos}` : null);
  };

  // Se calcula en cada render a partir de los pedidos, así siempre está actualizado
  const p = buscado ? pedidos.find((x) => x.id === buscado) : null;

  let resultado = null;
  if (buscado && !p) resultado = "noexiste";
  else if (p && CERRADOS[p.estado]) resultado = "cerrado";
  else if (p?.estado === "listo") resultado = "listo";
  else if (p?.estado === "entregado") resultado = "entregado";
  else if (p) resultado = "pendiente";

  const lineas = p?.lineas || (p ? [{ cant: p.items, nombre: "Productos del pedido", opciones: "", importe: p.total }] : []);

  return (
    <main className="content">
      <div className="codigo-wrap">
        <div className="breadcrumb">Atención › Entrega contra código</div>
        <h1>Entrega contra código</h1>
        <p className="panel-note" style={{ marginTop: 4 }}>
          Pide al comensal los cuatro dígitos de su código y confirma la entrega.
        </p>

        <label className="panel-title" htmlFor="codigo" style={{ display: "block", marginTop: 24 }}>
          CÓDIGO DE PEDIDO
        </label>
        <div className="codigo-fila">
          <input
            id="codigo"
            className={`codigo-input ${resultado === "noexiste" ? "error" : ""}`}
            placeholder="PED-4835"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && buscar()}
          />
          <button className="btn btn-primary" onClick={buscar}>Buscar</button>
        </div>

        {resultado === "noexiste" && (
          <div className="msg msg-error">
            No existe un pedido con ese código en tu local para el {fecha || "día"}. Verifica los cuatro
            dígitos con el comensal.
          </div>
        )}

        {resultado === "cerrado" && (
          <div className="msg msg-info">
            El pedido {p.id} fue {CERRADOS[p.estado]}. No se puede entregar.
          </div>
        )}

        {resultado === "pendiente" && (
          <div className="msg msg-info">
            El pedido {p.id} todavía no está listo. Márcalo como listo desde la bandeja
            antes de entregarlo.
          </div>
        )}

        {resultado === "entregado" && (
          <>
            <div className={`msg ${recien === p.id ? "msg-ok" : "msg-info"}`}>
              {recien === p.id
                ? `Entrega registrada a las ${p.entregado}.`
                : `Este pedido ya fue entregado a las ${p.entregado} a ${p.cliente}. No se puede volver a entregar.`}
            </div>
            <button className="btn btn-secondary btn-bloque" onClick={() => onVerDetalle(p.id)}>
              Ver detalle del pedido
            </button>
          </>
        )}

        {resultado === "listo" && (
          <div className="resultado">
            <div className="resultado-top">
              <h3>{p.id} · {p.cliente}</h3>
              <span className="tag-listo">Listo</span>
            </div>
            {lineas.map((l, i) => (
              <div key={i} className="res-linea">
                <span>{l.cant} × {l.nombre}{l.opciones ? ` · ${l.opciones}` : ""}</span>
                <strong>{soles(l.importe)}</strong>
              </div>
            ))}
            <div className="res-total">
              <span className="ped-meta">Cobrar en el mostrador · recojo {p.hora} del {p.fecha}</span>
              <strong>{soles(p.total)}</strong>
            </div>
            <button
              className="btn btn-listo btn-bloque"
              onClick={() => { onEntregar(p.id); setRecien(p.id); }}
            >
              Marcar como entregado
            </button>
          </div>
        )}
      </div>
    </main>
  );
}