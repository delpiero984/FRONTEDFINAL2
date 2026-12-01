import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useSesion } from "../../hu1-cuenta/SesionContext.js";
import { obtenerLocal, cambiarEstadoLocal } from "../../hu2-local/api.js";
import {
  cargarBandeja, avanzarPedido, retrocederPedido, rechazarPedido,
  entregarPedido, marcarNoRecogido,
} from "../api.js";
import DetallePedido from "./DetallePedido";
import ModalRechazo from "./ModalRechazo";
import EntregaCodigo from "./EntregaCodigo";
import ResumenDia from "./ResumenDia";

const plural = (n) => `${n} ${n === 1 ? "ítem" : "ítems"}`;
const soles = (n) => `S/ ${n.toFixed(2)}`;
const REFRESCO_MS = 30000; // la bandeja se vuelve a pedir cada 30 s para que lleguen los pedidos nuevos

/* Columna de los pedidos recibidos, en preparacion, listos y entregados */
const COLUMNAS = [
  { id: "recibido", titulo: "RECIBIDOS", clase: "recibidos" },
  { id: "preparacion", titulo: "EN PREPARACIÓN", clase: "preparacion" },
  { id: "listo", titulo: "LISTOS", clase: "listos" },
  { id: "entregado", titulo: "ENTREGADOS", clase: "entregados" },
];

// Estados que la bandeja no muestra (el pedido sale de la pantalla)
const OCULTOS = ["rechazado", "no_recogido", "cancelado"];

/* Barra lateral de Atencion */

const NOMBRE_VISTA = {
  bandeja: "Bandeja del día",
  codigo: "Entrega contra código",
  resumen: "Resumen del día",
};

// "Reseñas" no aparece: es de HU-6, que el grupo no desarrolla (igual que en LayoutLocal).
const MENU = [
  { grupo: "ATENCIÓN", items: ["Bandeja del día", "Entrega contra código", "Resumen del día"] },
  { grupo: "CARTA", items: ["Mi carta", "Opciones y agregados", "Agotados del día"] },
  { grupo: "LOCAL", items: ["Perfil del local", "Horario de atención"] },
];

/* Pantallas de la historia 2: cada opción del menú lleva a su ruta (las declara hu2-local/rutas.jsx) */
const RUTAS_HU2 = {
  "Mi carta": "/local/carta",
  "Opciones y agregados": "/local/opciones",
  "Agotados del día": "/local/disponibilidad",
  "Perfil del local": "/local/perfil",
  "Horario de atención": "/local/horario",
};

const iniciales = (nombre) =>
  (nombre || "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/* Detalles de cada pedido (botones) */

function Tarjeta({ p, onAvanzar, onRechazar, onAbrir }) {
  const accion = {
    recibido: ["Preparar", "btn-primary"],
    preparacion: ["Marcar listo", "btn-listo"],
    listo: ["Entregar", "btn-oscuro"],
  }[p.estado];

  const resalte = p.destacado ? (p.estado === "preparacion" ? "urgente" : "destacado") : "";
  // "faltan" solo llega cuando se está viendo el día de hoy (o con la hora de demo)
  const enPrep = p.estado === "preparacion" && p.faltan;

  return (
    <div className={`ped ${resalte} ${p.estado === "entregado" ? "hecho" : ""}`}>
      <div className="ped-top">
        <span
          className="ped-id ped-id-link"
          role="button"
          tabIndex={0}
          onClick={() => onAbrir(p.id)}
          onKeyDown={(e) => e.key === "Enter" && onAbrir(p.id)}
        >
          {p.id}
        </span>
        <span className="ped-hora">{enPrep ? `en ${p.faltan}` : p.hora}</span>
      </div>
      <div className="ped-meta">
        {enPrep ? `${plural(p.items)} · recojo ${p.hora}` : `${plural(p.items)} · ${soles(p.total)}`}
      </div>
      <div className="ped-meta">
        {p.estado === "entregado"
          ? `${p.cliente} · entregado ${p.entregado}`
          : `${p.cliente}${p.nota ? ` · ${p.nota} nota` : ""}`}
      </div>

      {accion && (
        <div className="ped-acciones">
          <button className={`btn ${accion[1]}`} onClick={() => onAvanzar(p.id)}>{accion[0]}</button>
          {p.estado === "recibido" && (
            <button className="btn btn-cancel" onClick={() => onRechazar(p.id)}>Rechazar</button>
          )}
        </div>
      )}
    </div>
  );
}

export default function PanelLocal({ onSalir, vistaInicial = "bandeja", detalleInicial = null }) {
  const { usuarioActual } = useSesion();
  // Solo una cuenta de tipo "local" tiene bandeja. El id viene del login de HU-1.
  const localId = usuarioActual?.tipoCuenta === "local" ? usuarioActual.id : null;

  const [pedidos, setPedidos] = useState([]); // todos los del día; la bandeja oculta los rechazados y no recogidos
  const [vencidos, setVencidos] = useState([]);
  const [datosDia, setDatosDia] = useState({ local: "", fecha: "", hora: null });
  const [estadoLocal, setEstadoLocal] = useState("abierto");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [vista, setVista] = useState(vistaInicial);
  const [detalleId, setDetalleId] = useState(detalleInicial);
  const [rechazandoId, setRechazandoId] = useState(null);

  const visibles = pedidos.filter((p) => !OCULTOS.includes(p.estado));
  const pedidoDetalle = visibles.find((p) => p.id === detalleId);
  const pedidoRechazo = pedidos.find((p) => p.id === rechazandoId);

  // Pide la bandeja a la API al entrar y la vuelve a pedir cada 30 s.
  useEffect(() => {
    if (!localId) return;
    let activo = true; // evita actualizar el estado si el componente ya se desmontó
    async function cargar() {
      try {
        const datos = await cargarBandeja(localId);
        if (!activo) return;
        setPedidos(datos.pedidos);
        setVencidos(datos.vencidos);
        setDatosDia({ local: datos.local, fecha: datos.fecha, hora: datos.hora });
        setError(null);
      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    const reloj = setInterval(cargar, REFRESCO_MS);
    return () => {
      activo = false;
      clearInterval(reloj);
    };
  }, [localId]);

  // Estado del local (abierto / suspendido / cerrado): es de HU-2, solo se lee y se cambia con su API
  useEffect(() => {
    if (!localId) return;
    obtenerLocal(localId).then((l) => setEstadoLocal(l.estado)).catch(() => {});
  }, [localId]);

  if (!localId) {
    return (
      <div className="hu5-root" style={{ padding: 24 }}>
        <p>Inicia sesión con la cuenta de tu local para ver la bandeja de pedidos.</p>
        <Link to="/login" className="btn btn-primary" style={{ display: "inline-block", marginTop: 12 }}>
          Iniciar sesión
        </Link>
      </div>
    );
  }
  if (cargando) return <p className="hu5-root" style={{ padding: 24 }}>Cargando…</p>;

  const activo = NOMBRE_VISTA[vista];
  const irA = (item) => {
    const v = Object.keys(NOMBRE_VISTA).find((k) => NOMBRE_VISTA[k] === item);
    if (v) { setVista(v); setDetalleId(null); }
  };

  // Los vencidos se muestran aparte, no en las columnas del tablero
  const idsVencidos = new Set(vencidos.map((v) => v.id));
  const enCola = visibles.filter((p) => p.estado !== "entregado" && !idsVencidos.has(p.id)).length;

  // Muestra en pantalla el pedido que devolvió la API
  const aplicar = (act) => {
    setPedidos((ps) => (ps.some((p) => p.id === act.id) ? ps.map((p) => (p.id === act.id ? act : p)) : [...ps, act]));
    // Un vencido deja de serlo si ya no está "listo" (se entregó, se marcó no recogido o retrocedió)
    setVencidos((vs) => vs.filter((v) => v.id !== act.id || act.estado === "listo"));
  };

  // Ejecuta una acción de la API y muestra el error si falla
  const ejecutar = async (accion) => {
    try {
      setError(null);
      await accion();
    } catch (err) {
      setError(err.message);
    }
  };

  const avanzar = (id) => ejecutar(async () => aplicar(await avanzarPedido(localId, id)));
  const retroceder = (id) => ejecutar(async () => aplicar(await retrocederPedido(localId, id)));

  const confirmarRechazo = ({ motivo, detalle }) =>
    ejecutar(async () => {
      aplicar(await rechazarPedido(localId, rechazandoId, { motivo, detalle }));
      setRechazandoId(null);
      setDetalleId(null);
    });

  const entregarIgual = (v) => ejecutar(async () => aplicar(await entregarPedido(localId, v.id)));
  const noRecogido = (v) => ejecutar(async () => aplicar(await marcarNoRecogido(localId, v.id)));

  const cambiarEstado = () =>
    ejecutar(async () => {
      const nuevo = estadoLocal === "abierto" ? "cerrado" : "abierto";
      const l = await cambiarEstadoLocal(localId, nuevo);
      setEstadoLocal(l.estado);
    });
  const textoEstado = { abierto: "Abierto", cerrado: "Cerrado", suspendido: "Recepción suspendida" }[estadoLocal];
  const nombreLocal = datosDia.local || usuarioActual.nombre || "Mi local";

  return (
    <div className="hu5-root app">
      <header className="header">
        <div className="logo">Campus Pide <small>· panel del local</small></div>
        <div className="user"><span className="thumb" /> {nombreLocal} ▾</div>
        <div className="spacer" />
        <div className="estado-local">
          Estado del local:
          <button className={`btn-abierto ${estadoLocal === "abierto" ? "" : "cerrado"}`} onClick={cambiarEstado}>
            {textoEstado} ▾
          </button>
        </div>
        <div className="user"><span className="avatar">{iniciales(nombreLocal)}</span> Encargado ▾</div>
      </header>

      {error && (
        <div className="msg msg-error" style={{ margin: "12px 24px" }}>
          {error}
        </div>
      )}

      <div className="body">
        <aside className="sidebar">
          {MENU.map((g) => (
            <div key={g.grupo} className="grupo">
              <h4>{g.grupo}</h4>
              {g.items.map((item) =>
                RUTAS_HU2[item] ? (
                  <Link key={item} to={RUTAS_HU2[item]}>
                    <span>{item}</span>
                  </Link>
                ) : (
                  <button key={item} className={item === activo ? "active" : ""} onClick={() => irA(item)}>
                    <span>{item}</span>
                    {item === "Bandeja del día" && <span className="badge">{enCola}</span>}
                  </button>
                )
              )}
            </div>
          ))}
        </aside>

        {vista === "codigo" ? (
          <EntregaCodigo
            pedidos={pedidos}
            fecha={datosDia.fecha}
            onEntregar={avanzar}
            onVerDetalle={(id) => { setVista("bandeja"); setDetalleId(id); }}
          />
        ) : vista === "resumen" ? (
          <ResumenDia localId={localId} nombreLocal={nombreLocal} />
        ) : pedidoDetalle ? (
          <DetallePedido
            p={pedidoDetalle}
            onVolver={() => setDetalleId(null)}
            onAvanzar={avanzar}
            onRetroceder={retroceder}
            onRechazar={setRechazandoId}
          />
        ) : (
          <main className="content">
            <div className="breadcrumb">Atención › Bandeja del día</div>
            <div className="page-head">
              <div>
                <h1>Bandeja del día</h1>
                <p>
                  {datosDia.fecha} · {visibles.length} pedidos de la jornada · {enCola} en cola
                  {datosDia.hora ? ` · hora actual ${datosDia.hora}` : ""}
                </p>
              </div>
              <div className="filters">
                <select><option>Agrupar por: estado</option></select>
                <button className="btn btn-primary" onClick={() => setVista("codigo")}>Entregar contra código</button>
              </div>
            </div>

            {vencidos.length > 0 && (
              <>
                <div className="vencidos-aviso">
                  {vencidos.length} {vencidos.length === 1 ? "pedido pasó" : "pedidos pasaron"} su franja de recojo hace más de 15 minutos.
                  Revisa si el comensal ya no vendrá.
                </div>
                <div className="vencidos-grid">
                  {vencidos.map((v) => (
                    <div key={v.id} className="ped vencido">
                      <div className="ped-top">
                        <span className="ped-id">{v.id}</span>
                        <span className="tag-venc">Vencido {v.min} min</span>
                      </div>
                      <div className="ped-meta">Recojo {v.recojo} · {plural(v.items)} · {soles(v.total)}</div>
                      <div className="ped-acciones">
                        <button className="btn btn-oscuro" onClick={() => entregarIgual(v)}>Entregar igual</button>
                        <button className="btn btn-destructive" onClick={() => noRecogido(v)}>No recogido</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {enCola === 0 && vencidos.length === 0 && visibles.every((p) => p.estado !== "entregado") ? (
              <div className="panel vacio">
                <div className="vacio-icono">▦</div>
                <h2>Sin pedidos por ahora</h2>
                <p className="muted">Cuando llegue un pedido aparecerá aquí ordenado por su hora de recojo.</p>
                <Link to="/local/carta" className="btn btn-secondary">Revisar mi carta</Link>
              </div>
            ) : (
              <section className="board">
                {COLUMNAS.map((c) => {
                  const lista = visibles.filter((p) => p.estado === c.id && !idsVencidos.has(p.id));
                  return (
                    <div key={c.id}>
                      <div className={`col-head ${c.clase}`}>
                        <span>{c.titulo}</span><span>{lista.length}</span>
                      </div>
                      {lista.map((p) => (
                        <Tarjeta key={p.id} p={p} onAvanzar={avanzar} onRechazar={setRechazandoId} onAbrir={setDetalleId} />
                      ))}
                    </div>
                  );
                })}
              </section>
            )}
          </main>
        )}
      </div>

      <footer className="footer">
        <span>Campus Pide · panel del local · Soporte: campuspide@ulima.edu.pe · Anexo 1180</span>
        <span>Sesión iniciada como {nombreLocal}</span>
      </footer>

      {pedidoRechazo && (
        <ModalRechazo
          pedido={pedidoRechazo}
          onVolver={() => setRechazandoId(null)}
          onConfirmar={confirmarRechazo}
        />
      )}

      {onSalir && <button className="cambiar-panel" onClick={onSalir}>← Panel de administración</button>}
    </div>
  );
}
