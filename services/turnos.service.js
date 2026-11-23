// Gestiona los turnos en memoria, sus identificadores y el recargo por atención prioritaria.
const N = 23;
const PORCENTAJE_RECARGO = N * 2; // 46 %.
const turnos = [];
let siguienteId = 1;

function calcularTotal(precioBase, prioritario) {
  if (prioritario === true) {
    const total = precioBase + (precioBase * (PORCENTAJE_RECARGO / 100));
    return Math.round(total * 100) / 100;
  }

  return precioBase;
}

function listar() {
  return turnos;
}

function obtenerPorId(id) {
  return turnos.find((turno) => turno.id === id);
}

function crear({ cliente, placa, vehiculo, servicio, fechaHora, precioBase, prioritario = false }) {
  const esPrioritario = prioritario === true;
  const turno = {
    id: siguienteId++,
    cliente,
    placa: placa.trim().toUpperCase(),
    vehiculo,
    servicio,
    fechaHora,
    precioBase,
    prioritario: esPrioritario,
    porcentajeRecargo: esPrioritario ? PORCENTAJE_RECARGO : 0,
    totalPagar: calcularTotal(precioBase, esPrioritario),
    creadoEn: new Date().toISOString(),
  };

  turnos.push(turno);
  return turno;
}

crear({
  cliente: 'Laura Gómez',
  placa: 'ABC123',
  vehiculo: 'Chevrolet Spark GT 2019',
  servicio: 'Cambio de aceite y filtro',
  fechaHora: '2026-11-26T08:00',
  precioBase: 120000,
  prioritario: false,
});

crear({
  cliente: 'Carlos Ramírez',
  placa: 'XYZ789',
  vehiculo: 'Renault Duster 2021',
  servicio: 'Revisión de frenos',
  fechaHora: '2026-11-26T10:30',
  precioBase: 200000,
  prioritario: true,
});

module.exports = { listar, obtenerPorId, crear, calcularTotal };
