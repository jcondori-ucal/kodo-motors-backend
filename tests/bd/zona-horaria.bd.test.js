// Zona horaria contra MySQL REAL: lo que guarda NOW() / CURRENT_TIMESTAMP debe leerse como la hora real.
// No corre con `npm test`: necesita la base levantada. Uso:  npm run test:bd
require('dotenv').config({ quiet: true });

const correr = process.env.PRUEBAS_BD === '1' ? describe : describe.skip;
const UN_MINUTO = 60 * 1000;

correr('zona horaria de la sesión MySQL', () => {
  const { pool } = require('../../src/config/db');

  afterAll(() => pool.end());

  test('NOW() leído por la API coincide con el reloj de Node (±1 min)', async () => {
    const [[fila]] = await pool.query('SELECT NOW() AS ahora');
    expect(Math.abs(fila.ahora.getTime() - Date.now())).toBeLessThan(UN_MINUTO);
  });

  test('CURDATE() es el mismo día que el reloj local de Node', async () => {
    const [[fila]] = await pool.query("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoy");
    const { hoyISO } = require('../../src/utils/fechas');
    expect(fila.hoy).toBe(hoyISO());
  });

  test('cada conexión nueva del pool también queda en la zona de Node', async () => {
    const conexiones = await Promise.all([pool.getConnection(), pool.getConnection(), pool.getConnection()]);
    try {
      for (const conexion of conexiones) {
        const [[fila]] = await conexion.query('SELECT NOW() AS ahora');
        expect(Math.abs(fila.ahora.getTime() - Date.now())).toBeLessThan(UN_MINUTO);
      }
    } finally {
      conexiones.forEach((c) => c.release());
    }
  });
});
