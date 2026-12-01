// Valida que seed.json cumpla el contrato de datos (CONTRATO_DE_DATOS.md).
// Uso: npm run validar-seed   (o: node scripts/validar-seed.mjs [ruta/al/seed.json])
import fs from "node:fs";

const ruta = process.argv[2] ?? new URL("../public/data/seed.json", import.meta.url);
const seed = JSON.parse(fs.readFileSync(ruta, "utf8"));

const errores = [];
const avisos = [];
const error = (msg) => errores.push(msg);
const aviso = (msg) => avisos.push(msg);


const DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"]; // índice = getUTCDay()
const ROLES = ["comensal", "local", "admin"];
const ESTADOS_CUENTA = ["activo", "bloqueado"];
const ESTADOS_LOCAL = ["abierto", "suspendido", "cerrado"];
const DISPONIBILIDAD = ["disponible", "agotado", "retirado"];
const TIPOS_SELECCION = ["unica", "multiple"];
const MOTIVOS_RECHAZO = ["producto_agotado", "fuera_de_horario", "capacidad_llena", "otro"];
const TRANSICIONES = {
  recibido: ["en_preparacion", "rechazado", "cancelado"],
  en_preparacion: ["listo", "recibido", "rechazado", "cancelado"],
  listo: ["entregado", "no_recogido"],
  entregado: [],
  rechazado: [],
  cancelado: [],
  no_recogido: [],
};
const ESTADOS_PEDIDO = Object.keys(TRANSICIONES);

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FECHA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-05:00$/;
const RUC = /^(10|20)\d{9}$/;
const TELEFONO = /^9\d{8}$/;
const PASSWORD = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
const CODIGO_PEDIDO = /^PED-\d{4}$/;

const PRECIO_MIN = 350;
const PRECIO_MAX = 1800;
const MINUTOS_FRANJA = 30;
const MINUTOS_CANCELACION = 20;
const MINUTOS_TOLERANCIA = 15;

const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const horaDe = (fechaHora) => fechaHora.slice(11, 16);
const fechaDe = (fechaHora) => fechaHora.slice(0, 10);
const diaDeSemana = (fecha) => {
  const [a, m, d] = fecha.split("-").map(Number);
  return DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
};
const esEnteroEnRango = (n, min, max = Infinity) => Number.isInteger(n) && n >= min && n <= max;

function indexar(nombre, lista = []) {
  const mapa = new Map();
  for (const item of lista) {
    if (mapa.has(item.id)) error(`${nombre}: id ${item.id} repetido`);
    mapa.set(item.id, item);
  }
  return mapa;
}

const usuarios = indexar("usuarios", seed.usuarios);
const locales = indexar("locales", seed.locales);
const categorias = indexar("categorias", seed.categorias);
const productos = indexar("productos", seed.productos);
const pedidos = indexar("pedidos", seed.pedidos);

// ---- Usuarios (HU-1) ----
const correos = new Set();
const localesConCuenta = new Set();
for (const u of usuarios.values()) {
  const ref = `usuario ${u.id}`;
  if (!ROLES.includes(u.rol)) error(`${ref}: rol "${u.rol}" no válido`);
  if (!ESTADOS_CUENTA.includes(u.estadoCuenta)) error(`${ref}: estadoCuenta "${u.estadoCuenta}" no válido`);
  if (correos.has(u.correo)) error(`${ref}: correo ${u.correo} repetido`);
  correos.add(u.correo);
  if (!PASSWORD.test(u.password ?? "")) error(`${ref}: la contraseña no cumple (8+ caracteres, una mayúscula y un número)`);
  if (!TELEFONO.test(u.telefono)) error(`${ref}: teléfono "${u.telefono}" debe tener 9 dígitos y empezar con 9`);

  if (u.rol === "comensal") {
    if (!u.correo.endsWith("@aloe.ulima.edu.pe")) error(`${ref}: el correo del comensal debe terminar en @aloe.ulima.edu.pe`);
    if (!u.nombres || !u.apellidos) error(`${ref}: el comensal necesita nombres y apellidos`);
    if (u.localId !== null) error(`${ref}: un comensal no debe tener localId`);
  }
  if (u.rol === "local") {
    if (!locales.has(u.localId)) error(`${ref}: localId ${u.localId} no existe`);
    if (localesConCuenta.has(u.localId)) error(`${ref}: el local ${u.localId} ya tiene otra cuenta`);
    localesConCuenta.add(u.localId);
  }
}

// ---- Locales (HU-2) ----
for (const l of locales.values()) {
  const ref = `local ${l.id} (${l.nombreComercial})`;
  if (!l.nombreComercial?.trim()) error(`${ref}: falta nombreComercial`);
  if (!RUC.test(l.ruc)) error(`${ref}: RUC "${l.ruc}" debe tener 11 dígitos y empezar con 10 o 20`);
  if ((l.descripcion ?? "").length > 240) error(`${ref}: descripción supera 240 caracteres`);
  if (!TELEFONO.test(l.telefono)) error(`${ref}: teléfono "${l.telefono}" no válido`);
  if (!ESTADOS_LOCAL.includes(l.estado)) error(`${ref}: estado "${l.estado}" no válido`);
  if (!Array.isArray(l.fotos)) error(`${ref}: fotos debe ser un arreglo`);
  if (!localesConCuenta.has(l.id)) aviso(`${ref}: no tiene cuenta de usuario asociada`);

  const dias = (l.horario ?? []).map((h) => h.dia);
  for (const dia of DIAS) {
    if (!dias.includes(dia)) error(`${ref}: falta el día "${dia}" en el horario`);
  }
  if (dias.length !== 7) error(`${ref}: el horario debe tener exactamente 7 días`);
  for (const h of l.horario ?? []) {
    if (h.abierto) {
      if (!HORA.test(h.apertura) || !HORA.test(h.cierre)) {
        error(`${ref}: horario de ${h.dia} con formato de hora inválido`);
      } else if (aMinutos(h.cierre) - aMinutos(h.apertura) < MINUTOS_FRANJA) {
        error(`${ref}: ${h.dia} debe abrir al menos ${MINUTOS_FRANJA} minutos`);
      }
    } else if (h.apertura !== null || h.cierre !== null) {
      error(`${ref}: ${h.dia} está cerrado, apertura y cierre deben ser null`);
    }
  }
}

// ---- Categorías (HU-2) ----
const nombresPorLocal = new Set();
for (const c of categorias.values()) {
  const ref = `categoría ${c.id} (${c.nombre})`;
  if (!locales.has(c.localId)) error(`${ref}: localId ${c.localId} no existe`);
  const clave = `${c.localId}|${c.nombre?.toLowerCase()}`;
  if (nombresPorLocal.has(clave)) error(`${ref}: nombre repetido en el mismo local`);
  nombresPorLocal.add(clave);
  if (!Number.isInteger(c.orden)) error(`${ref}: orden debe ser entero`);
}

// ---- Productos y opciones (HU-2) ----
const idsGrupo = new Set();
const idsAlternativa = new Set();
for (const p of productos.values()) {
  const ref = `producto ${p.id} (${p.nombre})`;
  if (!locales.has(p.localId)) error(`${ref}: localId ${p.localId} no existe`);
  const cat = categorias.get(p.categoriaId);
  if (!cat) error(`${ref}: categoriaId ${p.categoriaId} no existe`);
  else if (cat.localId !== p.localId) error(`${ref}: su categoría pertenece a otro local`);
  if (!p.nombre?.trim()) error(`${ref}: falta nombre`);
  if ((p.descripcion ?? "").length > 160) error(`${ref}: descripción supera 160 caracteres`);
  if (!esEnteroEnRango(p.precioCent, PRECIO_MIN, PRECIO_MAX)) {
    error(`${ref}: precioCent ${p.precioCent} fuera de rango (${PRECIO_MIN}–${PRECIO_MAX})`);
  }
  if (!esEnteroEnRango(p.tiempoPreparacionMin, 1)) error(`${ref}: tiempoPreparacionMin debe ser entero ≥ 1`);
  if (!DISPONIBILIDAD.includes(p.disponibilidad)) error(`${ref}: disponibilidad "${p.disponibilidad}" no válida`);
  if (!p.fotoUrl) error(`${ref}: la fotografía es obligatoria`);

  for (const g of p.gruposOpciones ?? []) {
    const refG = `${ref} › grupo ${g.id} (${g.nombre})`;
    if (idsGrupo.has(g.id)) error(`${refG}: id de grupo repetido`);
    idsGrupo.add(g.id);
    if (!TIPOS_SELECCION.includes(g.tipoSeleccion)) error(`${refG}: tipoSeleccion "${g.tipoSeleccion}" no válido`);
    if (typeof g.obligatorio !== "boolean") error(`${refG}: obligatorio debe ser booleano`);
    if (!g.alternativas?.length) error(`${refG}: necesita al menos una alternativa`);
    for (const a of g.alternativas ?? []) {
      if (idsAlternativa.has(a.id)) error(`${refG}: id de alternativa ${a.id} repetido`);
      idsAlternativa.add(a.id);
      if (!esEnteroEnRango(a.precioExtraCent, 0)) error(`${refG}: precioExtraCent de "${a.nombre}" debe ser entero ≥ 0`);
    }
  }
}

// ---- Pedidos (HU-4 crea, HU-5 cambia estado) ----
const codigos = new Set();
for (const pe of pedidos.values()) {
  const ref = `pedido ${pe.id} (${pe.codigo})`;
  if (!CODIGO_PEDIDO.test(pe.codigo)) error(`${ref}: el código debe tener formato PED-####`);
  if (codigos.has(pe.codigo)) error(`${ref}: código repetido`);
  codigos.add(pe.codigo);

  const comensal = usuarios.get(pe.comensalId);
  if (comensal?.rol !== "comensal") error(`${ref}: comensalId ${pe.comensalId} no es un comensal`);
  const local = locales.get(pe.localId);
  if (!local) error(`${ref}: localId ${pe.localId} no existe`);
  if (!ESTADOS_PEDIDO.includes(pe.estado)) error(`${ref}: estado "${pe.estado}" no válido`);

  // Franja dentro del horario del día
  if (!FECHA.test(pe.fechaRecojo) || !HORA.test(pe.franja)) {
    error(`${ref}: fechaRecojo o franja con formato inválido`);
  } else if (local) {
    const dia = diaDeSemana(pe.fechaRecojo);
    const h = local.horario.find((x) => x.dia === dia);
    if (!h?.abierto) {
      error(`${ref}: el local no atiende los ${dia}`);
    } else {
      const f = aMinutos(pe.franja);
      const ap = aMinutos(h.apertura);
      const ultima = aMinutos(h.cierre) - MINUTOS_FRANJA;
      if (f < ap || f > ultima) error(`${ref}: franja ${pe.franja} fuera del horario (${h.apertura}–${h.cierre}, última ${ultima / 60 | 0}:${String(ultima % 60).padStart(2, "0")})`);
      if ((f - ap) % MINUTOS_FRANJA !== 0) error(`${ref}: franja ${pe.franja} no cae en la grilla de ${MINUTOS_FRANJA} min desde ${h.apertura}`);
    }
  }

  // Ítems y totales
  if (!pe.items?.length) error(`${ref}: el pedido no tiene ítems`);
  let total = 0;
  for (const [i, it] of (pe.items ?? []).entries()) {
    const refI = `${ref} › ítem ${i + 1}`;
    const prod = productos.get(it.productoId);
    if (!prod) {
      error(`${refI}: productoId ${it.productoId} no existe`);
      continue;
    }
    if (prod.localId !== pe.localId) error(`${refI}: el producto es de otro local (todos los ítems deben ser del mismo local)`);
    if (it.precioUnitCent !== prod.precioCent) aviso(`${refI}: precioUnitCent ${it.precioUnitCent} difiere del precio actual ${prod.precioCent} (válido si el precio cambió después)`);
    if (!esEnteroEnRango(it.cantidad, 1)) error(`${refI}: cantidad debe ser entero ≥ 1`);
    if (it.nota !== null && it.nota.length > 120) error(`${refI}: la nota supera 120 caracteres`);

    const elegidasPorGrupo = new Map();
    let extras = 0;
    for (const op of it.opciones ?? []) {
      const grupo = prod.gruposOpciones.find((g) => g.id === op.grupoId);
      const alt = grupo?.alternativas.find((a) => a.id === op.alternativaId);
      if (!grupo || !alt) {
        error(`${refI}: la opción ${op.grupoId}/${op.alternativaId} no existe en el producto`);
        continue;
      }
      if (op.precioExtraCent !== alt.precioExtraCent) aviso(`${refI}: precio de "${alt.nombre}" difiere del actual`);
      elegidasPorGrupo.set(grupo.id, (elegidasPorGrupo.get(grupo.id) ?? 0) + 1);
      extras += op.precioExtraCent;
    }
    for (const g of prod.gruposOpciones) {
      const n = elegidasPorGrupo.get(g.id) ?? 0;
      if (g.obligatorio && n === 0) error(`${refI}: falta elegir el grupo obligatorio "${g.nombre}"`);
      if (g.tipoSeleccion === "unica" && n > 1) error(`${refI}: el grupo "${g.nombre}" es de selección única`);
    }
    const esperado = (it.precioUnitCent + extras) * it.cantidad;
    if (it.subtotalCent !== esperado) error(`${refI}: subtotalCent ${it.subtotalCent}, se esperaba ${esperado}`);
    total += it.subtotalCent;
  }
  if (pe.totalCent !== total) error(`${ref}: totalCent ${pe.totalCent}, se esperaba ${total}`);

  // Historial de estados
  const hist = pe.historialEstados ?? [];
  if (hist[0]?.estado !== "recibido") error(`${ref}: el historial debe empezar en "recibido"`);
  if (hist.at(-1)?.estado !== pe.estado) error(`${ref}: el último estado del historial no coincide con "${pe.estado}"`);
  for (let i = 0; i < hist.length; i++) {
    if (!FECHA_HORA.test(hist[i].en)) error(`${ref}: fecha-hora "${hist[i].en}" debe tener formato ISO con -05:00`);
    if (i === 0) continue;
    const [antes, ahora] = [hist[i - 1], hist[i]];
    if (!TRANSICIONES[antes.estado]?.includes(ahora.estado)) error(`${ref}: transición no permitida ${antes.estado} → ${ahora.estado}`);
    if (ahora.en < antes.en) error(`${ref}: el historial no está en orden cronológico`);
  }
  if (pe.creadoEn !== hist[0]?.en) aviso(`${ref}: creadoEn no coincide con la fecha de "recibido"`);

  const ultimo = hist.at(-1);
  if (ultimo && FECHA_HORA.test(ultimo.en) && fechaDe(ultimo.en) === pe.fechaRecojo && HORA.test(pe.franja)) {
    const minutoEvento = aMinutos(horaDe(ultimo.en));
    if (pe.estado === "cancelado" && minutoEvento > aMinutos(pe.franja) - MINUTOS_CANCELACION) {
      error(`${ref}: se canceló a menos de ${MINUTOS_CANCELACION} min de la franja`);
    }
    if (pe.estado === "no_recogido" && minutoEvento < aMinutos(pe.franja) + MINUTOS_TOLERANCIA) {
      error(`${ref}: se marcó no recogido antes de los ${MINUTOS_TOLERANCIA} min de tolerancia`);
    }
  }

  // Motivo de rechazo
  if (pe.estado === "rechazado") {
    if (!MOTIVOS_RECHAZO.includes(pe.motivoRechazo?.tipo)) error(`${ref}: rechazo sin motivo válido`);
    if (!pe.motivoRechazo?.detalle || pe.motivoRechazo.detalle.length > 160) error(`${ref}: el detalle del rechazo es obligatorio (máx. 160)`);
  } else if (pe.motivoRechazo !== null) {
    error(`${ref}: solo un pedido rechazado lleva motivoRechazo`);
  }
}

// ---- Cobertura de escenarios ----
const contar = (lista, campo) =>
  lista.reduce((acc, x) => ({ ...acc, [x[campo]]: (acc[x[campo]] ?? 0) + 1 }), {});
const categoriasVacias = [...categorias.values()].filter((c) => ![...productos.values()].some((p) => p.categoriaId === c.id));

console.log("Colecciones:", {
  usuarios: usuarios.size,
  locales: locales.size,
  categorias: categorias.size,
  productos: productos.size,
  pedidos: pedidos.size,
});
console.log("Locales por estado:", contar([...locales.values()], "estado"));
console.log("Productos por disponibilidad:", contar([...productos.values()], "disponibilidad"));
console.log("Pedidos por estado:", contar([...pedidos.values()], "estado"));
console.log("Categorías vacías:", categoriasVacias.map((c) => `${c.nombre} (local ${c.localId})`));

const faltantes = [
  ...ESTADOS_LOCAL.filter((e) => ![...locales.values()].some((l) => l.estado === e)).map((e) => `local "${e}"`),
  ...DISPONIBILIDAD.filter((e) => ![...productos.values()].some((p) => p.disponibilidad === e)).map((e) => `producto "${e}"`),
  ...ESTADOS_PEDIDO.filter((e) => ![...pedidos.values()].some((p) => p.estado === e)).map((e) => `pedido "${e}"`),
];
if (faltantes.length) aviso(`Escenarios sin cubrir: ${faltantes.join(", ")}`);

for (const a of avisos) console.log("AVISO:", a);
if (errores.length) {
  for (const e of errores) console.log("ERROR:", e);
  console.log(`\n✗ ${errores.length} error(es) en el seed.`);
  process.exit(1);
}
console.log("\n✓ El seed cumple el contrato.");
