// El estado abierto/cerrado lo determina el backend; el horario solo se presenta.
export function textoHorario(local) {
  const horario = local.horario?.trim() || "";
  if (local.abierto) return horario || "Horario no registrado";

  const horas = horario.match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g) || [];
  if (horas.length === 2) return `Abre de ${horas[0]} a ${horas[1]}`;
  if (horas.length === 1) return `Abre a las ${horas[0]} · cierre no registrado`;
  return horario || "Horario no registrado";
}
