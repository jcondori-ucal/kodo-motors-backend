// Controlador de la consulta pública de citas: lee req (ya validado y limpio), llama al servicio y responde.
const asyncHandler = require('../utils/asyncHandler');
const servicio = require('../services/citas-publicas.service');

const consultar = asyncHandler(async (req, res) => {
  // La respuesta depende de datos privados (placa + celular): que ningún navegador o proxy la guarde
  res.setHeader('Cache-Control', 'no-store');
  res.json(await servicio.consultar(req.body.placa, req.body.telefono));
});

module.exports = { consultar };
