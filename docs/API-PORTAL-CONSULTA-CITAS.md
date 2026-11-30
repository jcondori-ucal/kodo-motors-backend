# API · Consulta pública de citas (sin sesión)

Complementa a `API-PORTAL-PUBLICO.md`. Para "Mi Vehículo" del portal: el cliente ve **sus** citas vigentes con la
placa y el celular de su reserva. No lleva token y nunca devuelve datos personales.

## POST `/api/publico/reservas/consulta`

Es `POST` para que el celular no viaje en la URL ni quede en registros de acceso.

```json
{ "placa": "KDO-777", "telefono": "933111222" }
```

Respuesta 200 (solo las citas pendientes o confirmadas desde hoy, ordenadas por fecha y hora):

```json
{ "citas": [
  { "id": 41, "estado": "pendiente", "fecha": "2026-12-03", "hora": "09:00",
    "sede": "Kodo Surquillo", "servicio": "Diagnóstico computarizado", "placa": "KDO-777" }
] }
```

| Estado | Cuándo |
|---|---|
| 200 | Formato válido. Si no hay citas, o la placa y el celular no son del mismo dueño: `{ "citas": [] }` |
| 400 | Placa o celular con formato inválido, o campos de más |
| 429 | Más de 30 consultas en 15 minutos desde la misma IP (`LIMITE_SEGUIMIENTO`) |

### Reglas de privacidad
- La respuesta es **idéntica** si la placa no existe, si el celular no es el del dueño o si no hay citas: nadie puede
  probar placas o celulares para descubrir qué está registrado.
- Solo se devuelven los datos de la cita; nunca nombre, celular ni correo.
- Las citas canceladas y las de días pasados no se muestran.
- Cabecera `Cache-Control: no-store`.

## Pruebas
- Jest: `tests/integracion/citas-publicas.api.test.js` (datos en memoria, sin MySQL).
- La consulta SQL real (`src/repositories/citas-publicas.repository.js`) se comprueba con MySQL levantado:
  reservar una cita en el portal y consultarla desde "Mi Vehículo" con placa y celular.
