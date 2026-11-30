// Consulta pública de citas en memoria: lee la agenda de bd-publico y los dueños de bd-clientes.
// Imita el SQL del repositorio: placa + celular del mismo dueño activo, citas vigentes desde `desde`.
const bdClientes = require('./bd-clientes');
const bdPublico = require('./bd-publico');

const SEDES = { 1: 'Kodo Surquillo', 2: 'Kodo La Molina', 3: 'Kodo San Miguel' };
const SERVICIOS = { 2: 'Diagnóstico computarizado' };

const citasPublicasRepo = {
  citasVigentes: async (placa, telefono, desde) => {
    const { vehiculos, clientes } = bdClientes.datos();
    const vehiculo = vehiculos.find((v) => v.placa === placa && v.activo);
    if (!vehiculo) return [];
    const dueno = clientes.find((c) => c.id === vehiculo.contacto_id && c.activo && c.telefono === telefono);
    if (!dueno) return [];
    return bdPublico
      .agenda()
      .filter((r) => r.vehiculo_id === vehiculo.id && r.activo && ['pendiente', 'confirmada'].includes(r.estado) && r.fecha >= desde)
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`))
      .map((r) => ({
        id: r.id,
        estado: r.estado,
        fecha: r.fecha,
        hora: r.hora,
        sede: SEDES[r.sede_id],
        servicio: SERVICIOS[r.servicio_id] ?? 'Servicio',
        placa: vehiculo.placa,
      }));
  },
};

module.exports = { citasPublicasRepo };
