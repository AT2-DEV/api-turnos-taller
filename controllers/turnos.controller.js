// Valida la entrada HTTP y construye las respuestas sin calcular tarifas.
const turnosService = require('../services/turnos.service');

function validarTurno(body) {
  const errores = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    errores.push('El cuerpo de la solicitud debe ser un objeto JSON');
    return errores;
  }

  const camposTexto = ['cliente', 'placa', 'vehiculo', 'servicio', 'fechaHora'];

  for (const campo of camposTexto) {
    const valor = body[campo];

    if (valor === undefined || valor === null || (typeof valor === 'string' && valor.trim() === '')) {
      errores.push(`El campo "${campo}" es obligatorio`);
    } else if (typeof valor !== 'string') {
      errores.push(`El campo "${campo}" debe ser texto`);
    } else if (campo === 'fechaHora' && Number.isNaN(Date.parse(valor))) {
      errores.push('El campo "fechaHora" debe ser una fecha válida (ej. 2026-11-27T08:30)');
    }
  }

  const { precioBase } = body;

  if (precioBase === undefined || precioBase === null || (typeof precioBase === 'string' && precioBase.trim() === '')) {
    errores.push('El campo "precioBase" es obligatorio');
  } else if (typeof precioBase !== 'number' || !Number.isFinite(precioBase)) {
    errores.push('El campo "precioBase" debe ser un número');
  } else if (precioBase <= 0) {
    errores.push('El campo "precioBase" debe ser mayor que cero');
  }

  if (Object.prototype.hasOwnProperty.call(body, 'prioritario') && typeof body.prioritario !== 'boolean') {
    errores.push('El campo "prioritario" debe ser true o false');
  }

  return errores;
}

function listar(req, res) {
  return res.status(200).json(turnosService.listar());
}

function obtenerPorId(req, res) {
  const turno = turnosService.obtenerPorId(Number(req.params.id));

  if (!turno) {
    return res.status(404).json({ error: `No existe un turno con id ${req.params.id}` });
  }

  return res.status(200).json(turno);
}

function crear(req, res) {
  const errores = validarTurno(req.body);

  if (errores.length > 0) {
    return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
  }

  const turno = turnosService.crear(req.body);
  return res.status(201).json(turno);
}

module.exports = { listar, obtenerPorId, crear, validarTurno };
