// Reglas del horario de atención (ver CONTRATO_DE_DATOS.md, sección 4).
// También las usarán HU-3 (locales abiertos) y HU-4 (elegir franja de recojo).

export const DIAS = [
  { clave: "lunes", nombre: "Lunes" },
  { clave: "martes", nombre: "Martes" },
  { clave: "miercoles", nombre: "Miércoles" },
  { clave: "jueves", nombre: "Jueves" },
  { clave: "viernes", nombre: "Viernes" },
  { clave: "sabado", nombre: "Sábado" },
  { clave: "domingo", nombre: "Domingo" },
];

export const MINUTOS_FRANJA = 30;

export const nombreDelDia = (clave) => DIAS.find((d) => d.clave === clave)?.nombre ?? clave;

// "07:30" → 450 minutos desde la medianoche
export function aMinutos(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

// 450 → "07:30"
export function aHora(minutos) {
  const h = String(Math.floor(minutos / 60)).padStart(2, "0");
  const m = String(minutos % 60).padStart(2, "0");
  return `${h}:${m}`;
}

// Franjas cada 30 minutos desde la apertura; la última es 30 minutos antes del cierre.
// { apertura: "07:00", cierre: "19:00" } → ["07:00", "07:30", …, "18:30"]
export function generarFranjas(dia) {
  if (!dia?.abierto) return [];
  const franjas = [];
  for (let m = aMinutos(dia.apertura); m <= aMinutos(dia.cierre) - MINUTOS_FRANJA; m += MINUTOS_FRANJA) {
    franjas.push(aHora(m));
  }
  return franjas;
}

// El local recibe pedidos si su estado es "abierto" Y la hora actual cae dentro del horario de hoy.
export function recibePedidosAhora(local, ahora = new Date()) {
  if (local.estado !== "abierto") return false;
  const claveHoy = DIAS[(ahora.getDay() + 6) % 7].clave; // getDay(): 0 = domingo, 1 = lunes…
  const hoy = local.horario.find((d) => d.dia === claveHoy);
  if (!hoy?.abierto) return false;
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  return minutosAhora >= aMinutos(hoy.apertura) && minutosAhora < aMinutos(hoy.cierre);
}
