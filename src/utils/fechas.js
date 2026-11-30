// Fechas como texto AAAA-MM-DD (así llegan de la base con DATE_FORMAT): se comparan como texto sin errores.

const aISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const hoyISO = () => aISO(new Date());

/** '2026-11-26' + 15 → '2026-12-11' */
function sumarDias(fechaISO, dias) {
  const d = new Date(`${fechaISO}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return aISO(d);
}

/** 0 = domingo */
const diaDeLaSemana = (fechaISO) => new Date(`${fechaISO}T12:00:00`).getDay();

/** '09:30' o '09:30:00' → 570 */
function minutosDelDia(hora) {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

/**
 * Desfase del reloj de Node en el formato de MySQL (`SET time_zone = '-05:00'`).
 * getTimezoneOffset() da minutos AL REVÉS (Lima = +300), por eso se invierte el signo.
 */
function zonaHorariaLocal(fecha = new Date()) {
  const minutos = -fecha.getTimezoneOffset();
  const signo = minutos < 0 ? '-' : '+';
  const absoluto = Math.abs(minutos);
  return `${signo}${String(Math.floor(absoluto / 60)).padStart(2, '0')}:${String(absoluto % 60).padStart(2, '0')}`;
}

module.exports = { hoyISO, sumarDias, diaDeLaSemana, minutosDelDia, zonaHorariaLocal };
