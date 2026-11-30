// Consulta pública de citas del portal: placa + celular del dueño, sin sesión. Datos en memoria.
jest.mock('../../src/repositories/reservas-publicas.repository', () => require('../helpers/bd-publico').reservasPublicasRepo);
jest.mock('../../src/repositories/citas-publicas.repository', () => require('../helpers/bd-citas-publicas').citasPublicasRepo);

const { request, app, esperarError, esperarValidacion, reiniciarDatos } = require('../helpers/api');
const bd = require('../helpers/bd-publico');

const fecha = bd.diaHabil(3);

const consultar = (cuerpo) => request(app).post('/api/publico/reservas/consulta').send(cuerpo);
// Lucía Ramírez (987654321) es dueña de ABC-123, que tiene una cita confirmada en la agenda inicial
const DUENA = { placa: 'ABC-123', telefono: '987654321' };

beforeEach(() => {
  reiniciarDatos();
  bd.reiniciar();
});

describe('POST /api/publico/reservas/consulta', () => {
  test('200 · el dueño ve su cita vigente, sin token y sin datos personales', async () => {
    const res = await consultar(DUENA);

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.citas).toHaveLength(1);
    expect(res.body.citas[0]).toMatchObject({ id: 1, estado: 'confirmada', fecha, hora: '10:00', sede: 'Kodo Surquillo', placa: 'ABC-123' });
    expect(Object.keys(res.body.citas[0]).sort()).toEqual(['estado', 'fecha', 'hora', 'id', 'placa', 'sede', 'servicio']);
    expect(JSON.stringify(res.body)).not.toMatch(/Lucía|987654321|lucia/i);
  });

  test('REGLA · placa ajena, celular equivocado y placa inexistente responden exactamente igual', async () => {
    const celularAjeno = await consultar({ placa: 'ABC-123', telefono: '955123456' });
    const placaInexistente = await consultar({ placa: 'QQQ-000', telefono: '987654321' });

    expect(celularAjeno.status).toBe(200);
    expect(celularAjeno.body).toEqual({ citas: [] });
    expect(placaInexistente.status).toBe(200);
    expect(placaInexistente.body).toEqual(celularAjeno.body);
  });

  test('las citas canceladas no aparecen', async () => {
    // BXD-456 (Carlos Huamán, 912345678) solo tiene una cita cancelada
    expect((await consultar({ placa: 'BXD-456', telefono: '912345678' })).body).toEqual({ citas: [] });
  });

  test('las citas de días pasados no aparecen', async () => {
    bd.agenda().push({ id: 99, sede_id: 1, vehiculo_id: 1, fecha: '2020-01-06', hora: '09:00', estado: 'confirmada', activo: true });
    const res = await consultar(DUENA);
    expect(res.body.citas.map((c) => c.id)).toEqual([1]);
  });

  test('una cita recién reservada aparece, ordenada por fecha', async () => {
    const nueva = await request(app).post('/api/publico/reservas').send({
      sede_id: 1, servicio_id: 2, fecha: bd.diaHabil(6), hora: '09:00',
      cliente: { nombre: 'Lucía Ramírez', telefono: '987654321' },
      vehiculo: { placa: 'ABC-123', modelo: 'CX-5', anio: 2022 },
    });
    expect(nueva.status).toBe(201);

    const res = await consultar(DUENA);
    expect(res.body.citas.map((c) => c.id)).toEqual([1, nueva.body.id]);
    expect(res.body.citas[1]).toMatchObject({ estado: 'pendiente', hora: '09:00', servicio: 'Diagnóstico computarizado' });
  });

  test('la placa se acepta en minúsculas y con espacios', async () => {
    const res = await consultar({ placa: ' abc-123 ', telefono: ' 987654321 ' });
    expect(res.body.citas).toHaveLength(1);
  });

  test('400 · placa y celular mal escritos', async () => {
    expect(esperarValidacion(await consultar({ placa: 'ABC123', telefono: '12345' })).sort()).toEqual(['placa', 'telefono']);
  });

  test('400 · faltan los dos datos', async () => {
    expect(esperarValidacion(await consultar({})).sort()).toEqual(['placa', 'telefono']);
  });

  test('400 · no admite campos de más', async () => {
    expect(esperarValidacion(await consultar({ ...DUENA, vehiculo_id: 1 }))).toContain('');
  });
});

describe('429 · límite de consultas', () => {
  test('tras el límite por IP se bloquea, aunque la consulta sea válida', async () => {
    // El límite se lee al cargar la app: se carga una copia aparte con un límite bajo
    process.env.LIMITE_SEGUIMIENTO = '2';
    let appLimitada;
    jest.isolateModules(() => {
      appLimitada = require('../../src/app');
    });
    delete process.env.LIMITE_SEGUIMIENTO;

    for (let i = 0; i < 2; i += 1) {
      expect((await request(appLimitada).post('/api/publico/reservas/consulta').send({})).status).toBe(400);
    }
    esperarError(await request(appLimitada).post('/api/publico/reservas/consulta').send(DUENA), 429, 'DEMASIADAS_PETICIONES');
  });
});
