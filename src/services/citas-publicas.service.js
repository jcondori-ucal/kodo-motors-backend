/**
 * Consulta pública de citas: el cliente ve SUS citas vigentes con la placa y el celular de su cuenta.
 *
 * Reglas:
 *  - Placa y celular deben coincidir con el mismo dueño; si no, la respuesta es una lista vacía.
 *  - La respuesta es idéntica si la placa no existe, si el celular no es el del dueño o si no hay citas:
 *    así nadie puede probar placas o celulares para descubrir qué está registrado.
 *  - Solo trae la cita (fecha, hora, sede, servicio, estado, placa): nunca nombre, celular ni correo.
 */
const repositorio = require('../repositories/citas-publicas.repository');
const { hoyISO } = require('../utils/fechas');

async function consultar(placa, telefono) {
  const filas = await repositorio.citasVigentes(placa, telefono, hoyISO());
  return {
    citas: filas.map(({ id, estado, fecha, hora, sede, servicio, placa: placaDelAuto }) => ({
      id, estado, fecha, hora, sede, servicio, placa: placaDelAuto,
    })),
  };
}

module.exports = { consultar };
