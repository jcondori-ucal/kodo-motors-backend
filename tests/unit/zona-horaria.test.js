// La sesión de MySQL debe usar la misma zona horaria que Node: si no, NOW() y CURDATE() salen en la hora
// del servidor de la base (UTC en Docker) y el portal muestra la hora de ingreso 5 horas adelantada.
const { zonaHorariaLocal } = require('../../src/utils/fechas');

const conDesfase = (minutos) => ({ getTimezoneOffset: () => minutos });

describe('zonaHorariaLocal: desfase de Node en el formato de SET time_zone', () => {
  test('Lima (UTC-5) → -05:00', () => {
    expect(zonaHorariaLocal(conDesfase(300))).toBe('-05:00');
  });

  test('UTC → +00:00', () => {
    expect(zonaHorariaLocal(conDesfase(0))).toBe('+00:00');
  });

  test('zona con media hora (India, UTC+5:30) → +05:30', () => {
    expect(zonaHorariaLocal(conDesfase(-330))).toBe('+05:30');
  });

  test('sin argumento usa el reloj actual y devuelve ±HH:MM', () => {
    expect(zonaHorariaLocal()).toMatch(/^[+-]\d{2}:\d{2}$/);
  });
});
