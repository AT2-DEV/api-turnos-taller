// Comprueba que el recorrido distingue cada capa y respeta los errores sin inventar ejecución.
const test = require('node:test');
const assert = require('node:assert/strict');
const { pasos } = require('../public/recorrido');

test('la consulta muestra siete entradas y salidas distintas', () => {
  const recorrido = pasos({ metodo: 'GET', ruta: '/api/turnos', estado: 200, datos: [{ id: 1 }] });
  assert.equal(recorrido.length, 7);
  assert.equal(new Set(recorrido.map((paso) => paso.entrada)).size, 7);
  assert.equal(new Set(recorrido.map((paso) => paso.salida)).size, 7);
  assert.ok(recorrido.every((paso) => !paso.omitido));
  assert.match(recorrido[2].entrada, /router.get\('\/'/);
  assert.match(recorrido[4].entrada, /turnosService.listar/);
});

test('la creación muestra la tarifa recibida del servidor y conserva la operación', () => {
  const operacion = { metodo: 'POST', ruta: '/api/turnos', estado: 201, cuerpo: { precioBase: 350000, prioritario: true }, datos: { id: 7, totalPagar: 511000, porcentajeRecargo: 46 } };
  const antes = JSON.stringify(operacion);
  const recorrido = pasos(operacion);
  assert.match(recorrido[4].salida, /511000/);
  assert.match(recorrido[6].salida, /#7/);
  assert.match(recorrido[5].entrada, /HTTP 201/);
  assert.equal(JSON.stringify(operacion), antes);
});

test('un 400 del controlador omite el servicio y muestra todos los detalles', () => {
  const recorrido = pasos({ metodo: 'POST', ruta: '/api/turnos', estado: 400, cuerpo: {}, datos: { error: 'Datos inválidos', detalles: ['Falta placa', 'Precio inválido'] } });
  assert.equal(recorrido[3].omitido, false);
  assert.equal(recorrido[4].omitido, true);
  assert.match(recorrido[3].salida, /Falta placa/);
  assert.match(recorrido[3].salida, /Precio inválido/);
  assert.match(recorrido[4].salida, /Sin nuevo id/);
});

test('un JSON roto omite rutas, controlador y servicio', () => {
  const recorrido = pasos({ metodo: 'POST', ruta: '/api/turnos', estado: 400, cuerpo: '{', datos: { error: 'JSON mal formado' } });
  assert.deepEqual(recorrido.map((paso) => paso.omitido), [false, false, true, true, true, false, false]);
  assert.match(recorrido[1].salida, /express.json/);
  assert.match(recorrido[5].salida, /JSON mal formado/);
});

test('un 404 por id sí ejecuta el servicio y devuelve ausencia', () => {
  const recorrido = pasos({ metodo: 'GET', ruta: '/api/turnos/no-existe', estado: 404, datos: { error: 'No existe un turno con id no-existe' } });
  assert.equal(recorrido[4].omitido, false);
  assert.match(recorrido[2].entrada, /\/:id/);
  assert.match(recorrido[4].salida, /undefined/);
  assert.match(recorrido[5].entrada, /404/);
});

test('sin respuesta no se afirma que el servidor ejecutó ni dejó de ejecutar', () => {
  const recorrido = pasos({ metodo: 'POST', ruta: '/api/turnos', estado: null, cuerpo: {}, errorRed: 'Sin conexión' });
  for (const indice of [1, 2, 3, 4]) {
    assert.equal(recorrido[indice].omitido, true);
    assert.match(recorrido[indice].salida, /No se puede afirmar/);
  }
  assert.equal(recorrido[5].entrada, 'Sin respuesta HTTP');
});

test('una respuesta no JSON no reutiliza datos de una operación anterior', () => {
  const recorrido = pasos({ metodo: 'GET', ruta: '/api/turnos', estado: 502, respuestaNoJson: true, textoRespuesta: '<p>Gateway</p>' });
  assert.equal(recorrido[4].omitido, true);
  assert.equal(recorrido[5].salida, '<p>Gateway</p>');
});

test('sin operación se muestran siete estados vacíos', () => {
  const recorrido = pasos(null);
  assert.equal(recorrido.length, 7);
  assert.ok(recorrido.every((paso) => paso.origen === 'SIN PETICIÓN'));
});
