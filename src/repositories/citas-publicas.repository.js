// Repositorio de la consulta pública de citas: único lugar con su SQL.
// Solo devuelve las citas vigentes de UN auto cuya placa y celular de dueño coinciden; nunca datos del cliente.
const { pool } = require('../config/db');

/** Citas pendientes o confirmadas desde `desde` (AAAA-MM-DD) del vehículo con esa placa y dueño con ese celular. */
async function citasVigentes(placa, telefono, desde) {
  const [filas] = await pool.query(
    `SELECT r.id, r.estado,
            DATE_FORMAT(r.fecha, '%Y-%m-%d') AS fecha,
            TIME_FORMAT(r.hora, '%H:%i') AS hora,
            s.nombre AS sede, sv.nombre AS servicio, v.placa
     FROM reservas r
     JOIN vehiculos v ON v.id = r.vehiculo_id
     JOIN contactos c ON c.id = v.contacto_id
     JOIN sedes s ON s.id = r.sede_id
     JOIN servicios sv ON sv.id = r.servicio_id
     WHERE v.placa = ? AND c.telefono = ?
       AND v.activo = 1 AND c.activo = 1 AND r.activo = 1
       AND r.estado IN ('pendiente', 'confirmada')
       AND r.fecha >= ?
     ORDER BY r.fecha, r.hora`,
    [placa, telefono, desde],
  );
  return filas;
}

module.exports = { citasVigentes };
