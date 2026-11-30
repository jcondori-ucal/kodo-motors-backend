// Formato de la consulta pública de citas (placa + celular). Sin sesión: los dos datos juntos son la llave.
const { body } = require('express-validator');
const { FORMATO_CELULAR } = require('./clientes.validators');
const { FORMATO_PLACA } = require('../models/vehiculo.model');

const CAMPOS_CONSULTA = ['placa', 'telefono'];

const reglasConsultaCitas = () => [
  body().custom((cuerpo) => {
    const extra = Object.keys(cuerpo || {}).filter((clave) => !CAMPOS_CONSULTA.includes(clave));
    if (extra.length) throw new Error(`Campos no permitidos: ${extra.join(', ')}`);
    return true;
  }),
  body('placa')
    .isString().withMessage('La placa es obligatoria').bail()
    .trim().toUpperCase()
    .matches(FORMATO_PLACA).withMessage('La placa debe tener el formato ABC-123'),
  body('telefono')
    .isString().withMessage('El celular debe enviarse como texto de 9 dígitos').bail()
    .trim().matches(FORMATO_CELULAR).withMessage('El celular debe tener 9 dígitos y empezar en 9'),
];

module.exports = { reglasConsultaCitas };
