// Consume la API, presenta sus respuestas y anima un recorrido explicativo sin calcular tarifas.
'use strict';

const porId = (id) => document.getElementById(id);
const formTurno = porId('formTurno');
const campos = formTurno.elements;
const moneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 2 });
const preferenciaMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
const nodosFlujo = [...document.querySelectorAll('[data-paso]')];
let turnosCargados = [];
let enCurso = false;
let ultimaOperacion = null;
let pasoActual = 0;
let recorrido = null;

function puedeAnimar() {
  return Boolean(window.gsap) && !preferenciaMovimiento.matches;
}

function crearElemento(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function avisar(tipo, mensaje, detalles = []) {
  const aviso = porId('avisos');
  aviso.className = `alert alert-${tipo} mb-4`;
  aviso.setAttribute('role', tipo === 'danger' ? 'alert' : 'status');
  aviso.replaceChildren(crearElemento('p', 'mb-0 fw-semibold', mensaje));
  if (Array.isArray(detalles) && detalles.length) {
    const lista = crearElemento('ul');
    detalles.forEach((detalle) => lista.append(crearElemento('li', '', detalle)));
    aviso.append(lista);
  }
  if (puedeAnimar()) window.gsap.fromTo(aviso, { y: -6, opacity: .4 }, { y: 0, opacity: 1, duration: .3, clearProps: 'all' });
}

function mostrarError(resultado) {
  avisar('danger', resultado.datos.error || 'No se pudo completar la solicitud.', resultado.datos.detalles);
}

function bloquear(bloqueado) {
  enCurso = bloqueado;
  porId('camposTurno').disabled = bloqueado;
  porId('camposBusqueda').disabled = bloqueado;
  document.querySelectorAll('[data-peticion]').forEach((boton) => { boton.disabled = bloqueado; });
  porId('formTurno').setAttribute('aria-busy', String(bloqueado));
  porId('formBuscar').setAttribute('aria-busy', String(bloqueado));
}

function detenerRecorrido() {
  if (recorrido) recorrido.kill();
  recorrido = null;
  if (window.gsap) window.gsap.set('.flow-dot', { clearProps: 'transform' });
}

async function solicitar(metodo, ruta, cuerpo, boton, textoEspera) {
  if (enCurso) return null;
  bloquear(true);
  detenerRecorrido();
  ultimaOperacion = null;
  mostrarPaso(0);
  const etiqueta = boton.querySelector('.button-label');
  const textoAnterior = etiqueta.textContent;
  etiqueta.textContent = textoEspera;
  const codigo = porId('codigoHttp');
  codigo.className = 'http-status';
  codigo.textContent = 'Enviando…';
  porId('peticionReal').textContent = `${metodo} ${ruta}\nAccept: application/json${cuerpo === undefined ? '' : `\nContent-Type: application/json\n\n${JSON.stringify(cuerpo, null, 2)}`}`;
  porId('respuestaReal').textContent = 'Esperando respuesta de la API…';
  const abortador = new AbortController();
  const limite = setTimeout(() => abortador.abort(), 15000);

  try {
    const opciones = { method: metodo, signal: abortador.signal, headers: { Accept: 'application/json' } };
    if (cuerpo !== undefined) {
      opciones.headers['Content-Type'] = 'application/json';
      opciones.body = JSON.stringify(cuerpo);
    }
    const respuesta = await fetch(ruta, opciones);
    const texto = await respuesta.text();
    codigo.textContent = `HTTP ${respuesta.status} ${respuesta.statusText}`.trim();
    codigo.className = `http-status ${respuesta.ok ? 'is-success' : 'is-error'}`;
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch {
      porId('respuestaReal').textContent = texto || '(Respuesta vacía)';
      ultimaOperacion = { metodo, ruta, cuerpo, estado: respuesta.status, respuestaNoJson: true, textoRespuesta: texto || '(Respuesta vacía)' };
      mostrarPaso(0);
      return { ok: false, datos: { error: 'El servidor no devolvió JSON. Comprueba la dirección de la API.' } };
    }
    porId('respuestaReal').textContent = JSON.stringify(datos, null, 2);
    ultimaOperacion = { metodo, ruta, cuerpo, datos, estado: respuesta.status, textoEstado: respuesta.statusText };
    porId('estadoConexion').textContent = 'API disponible';
    porId('estadoConexion').classList.remove('is-offline');
    mostrarPaso(0);
    if (puedeAnimar()) window.gsap.fromTo(codigo, { scale: .9 }, { scale: 1, duration: .3, clearProps: 'transform' });
    return { ok: respuesta.ok, datos };
  } catch (error) {
    const mensaje = error.name === 'AbortError'
      ? 'La API tardó más de 15 segundos. Comprueba el servidor y vuelve a intentarlo.'
      : 'No se pudo conectar con la API. Comprueba que el servidor esté iniciado y vuelve a intentarlo.';
    ultimaOperacion = { metodo, ruta, cuerpo, estado: null, errorRed: mensaje };
    mostrarPaso(0);
    codigo.textContent = 'Sin respuesta HTTP';
    codigo.className = 'http-status is-offline';
    porId('respuestaReal').textContent = mensaje;
    porId('estadoConexion').textContent = 'Sin conexión';
    porId('estadoConexion').classList.add('is-offline');
    return { ok: false, datos: { error: mensaje } };
  } finally {
    clearTimeout(limite);
    etiqueta.textContent = textoAnterior;
    bloquear(false);
  }
}

function formatearFecha(valor) {
  // Se presenta la fecha enviada sin cambiar su zona horaria ni aplicar reglas de agenda.
  const partes = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(valor);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]} · ${partes[4]}:${partes[5]}` : valor;
}

function mostrarTurnos(turnos, resumen, nuevoId) {
  const cuerpo = porId('tablaTurnos');
  const fragmento = document.createDocumentFragment();
  for (const turno of turnos) {
    const fila = crearElemento('tr', turno.id === nuevoId ? 'new-turno' : '');
    fila.dataset.id = turno.id;
    const id = crearElemento('td');
    id.append(crearElemento('span', 'id-tag', `#${turno.id}`));
    const cliente = crearElemento('td');
    cliente.append(crearElemento('span', 'cell-primary', turno.cliente), crearElemento('span', 'cell-secondary plate-tag', turno.placa), crearElemento('span', 'cell-secondary', turno.vehiculo));
    const servicio = crearElemento('td');
    servicio.append(crearElemento('span', 'cell-primary', turno.servicio), crearElemento('span', 'cell-secondary', formatearFecha(turno.fechaHora)));
    const prioridad = crearElemento('td');
    prioridad.append(crearElemento('span', `priority-badge${turno.prioritario ? ' is-priority' : ''}`, turno.prioritario ? 'Prioritaria' : 'Normal'));
    const recargo = crearElemento('td', 'amount', `${turno.porcentajeRecargo} %`);
    const total = crearElemento('td', 'text-end');
    total.append(crearElemento('span', 'cell-primary amount', moneda.format(turno.totalPagar)), crearElemento('span', 'cell-secondary amount', `Base: ${moneda.format(turno.precioBase)}`));
    fila.append(id, cliente, servicio, prioridad, recargo, total);
    fragmento.append(fila);
  }
  if (!turnos.length) {
    const fila = crearElemento('tr');
    const celda = crearElemento('td', 'empty-state', 'Sin resultados. Pulsa Actualizar para consultar la agenda completa.');
    celda.colSpan = 6;
    fila.append(celda);
    fragmento.append(fila);
  }
  cuerpo.replaceChildren(fragmento);
  porId('contadorTurnos').textContent = turnos.length;
  porId('resumenAgenda').textContent = resumen;
  if (puedeAnimar() && nuevoId) {
    window.gsap.fromTo(cuerpo.querySelector('.new-turno'), { opacity: .2, x: 12 }, { opacity: 1, x: 0, duration: .5, clearProps: 'opacity,transform' });
  }
}

async function cargarTurnos(inicial = false) {
  const resultado = await solicitar('GET', '/api/turnos', undefined, porId('actualizarTurnos'), 'Consultando…');
  if (!resultado) return;
  if (!resultado.ok) {
    porId('resumenAgenda').textContent = 'No se pudo actualizar la agenda.';
    if (!turnosCargados.length) mostrarTurnos([], 'No se pudo cargar la agenda. Vuelve a intentarlo.');
    mostrarError(resultado);
    return;
  }
  turnosCargados = resultado.datos;
  mostrarTurnos(turnosCargados, `${turnosCargados.length} ${turnosCargados.length === 1 ? 'turno registrado' : 'turnos registrados'} · Agenda actualizada`);
  if (!inicial) avisar('success', 'Agenda actualizada con los datos del servidor.');
}

formTurno.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const precio = campos.precioBase.value.trim();
  const datos = {
    cliente: campos.cliente.value,
    placa: campos.placa.value,
    vehiculo: campos.vehiculo.value,
    servicio: campos.servicio.value,
    fechaHora: campos.fechaHora.value,
    precioBase: precio === '' ? null : Number(precio),
    prioritario: campos.prioritario.checked,
  };
  const resultado = await solicitar('POST', '/api/turnos', datos, porId('guardarTurno'), 'Creando turno…');
  if (!resultado) return;
  if (!resultado.ok) { mostrarError(resultado); return; }
  const turno = resultado.datos;
  turnosCargados = [...turnosCargados.filter((item) => item.id !== turno.id), turno];
  mostrarTurnos(turnosCargados, `Turno #${turno.id} agregado. Actualiza cuando quieras volver a consultar el servidor.`, turno.id);
  avisar('success', `Turno #${turno.id} creado para ${turno.cliente}. Total calculado por el servidor: ${moneda.format(turno.totalPagar)}.`);
  formTurno.reset();
  mostrarPrioridad();
});

porId('formBuscar').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const id = porId('buscarId').value.trim();
  if (!id) { avisar('warning', 'Escribe el id del turno que quieres consultar.'); return; }
  const resultado = await solicitar('GET', `/api/turnos/${encodeURIComponent(id)}`, undefined, porId('consultarTurno'), 'Buscando…');
  if (!resultado) return;
  if (!resultado.ok) {
    mostrarTurnos([], `La consulta del id ${id} no devolvió un turno.`);
    mostrarError(resultado);
    return;
  }
  mostrarTurnos([resultado.datos], `Mostrando el turno #${resultado.datos.id}. Pulsa Actualizar para ver todos.`);
  avisar('success', `Turno #${resultado.datos.id} encontrado.`);
});

porId('actualizarTurnos').addEventListener('click', () => cargarTurnos());

function mostrarPrioridad() {
  const caja = porId('prioridadBox');
  caja.classList.toggle('is-priority', campos.prioritario.checked);
  if (puedeAnimar()) window.gsap.fromTo(caja, { scale: .98 }, { scale: 1, duration: .25, clearProps: 'transform' });
}
campos.prioritario.addEventListener('change', mostrarPrioridad);

function cargarEjemplo(valido) {
  formTurno.reset();
  campos.cliente.value = valido ? 'Andrés Ríos' : 'Pedro Pérez';
  campos.placa.value = valido ? 'hjk456' : '';
  campos.vehiculo.value = valido ? 'Mazda 3 2020' : '';
  campos.servicio.value = valido ? 'Sincronización' : 'Diagnóstico';
  campos.fechaHora.value = '2026-11-27T09:00';
  campos.precioBase.value = valido ? '350000' : '-50000';
  campos.prioritario.checked = valido;
  mostrarPrioridad();
  avisar('info', valido ? 'Ejemplo listo. Pulsa Crear turno para enviar la petición real y ver la respuesta 201.' : 'Ejemplo con tres errores listo: faltan placa y vehículo, y el precio es negativo. Pulsa Crear turno para ver el 400 de la API.');
  formTurno.scrollIntoView({ behavior: preferenciaMovimiento.matches ? 'instant' : 'smooth', block: 'center' });
  campos.cliente.focus({ preventScroll: true });
}
porId('ejemploValido').addEventListener('click', () => cargarEjemplo(true));
porId('ejemploInvalido').addEventListener('click', () => cargarEjemplo(false));

function mostrarPaso(indice) {
  pasoActual = indice;
  const pasos = window.RecorridoTurnos.pasos(ultimaOperacion);
  const paso = pasos[indice];
  nodosFlujo.forEach((nodo, posicion) => {
    nodo.classList.toggle('is-active', posicion === indice);
    nodo.classList.toggle('is-done', posicion < indice && !pasos[posicion].omitido);
    nodo.classList.toggle('is-skipped', pasos[posicion].omitido);
    if (posicion === indice) nodo.setAttribute('aria-current', 'step');
    else nodo.removeAttribute('aria-current');
  });
  porId('numeroPaso').textContent = `Paso ${indice + 1} de 7`;
  porId('tituloPaso').textContent = paso.titulo;
  porId('textoPaso').textContent = paso.texto;
  porId('tituloEntrada').textContent = paso.origen;
  porId('tituloSalida').textContent = paso.destino;
  porId('peticionJson').textContent = paso.entrada;
  porId('respuestaJson').textContent = paso.salida;
  porId('estadoPaso').textContent = paso.estado;
  porId('estadoPaso').className = `http-status${paso.omitido ? ' is-error' : ''}`;
  document.querySelectorAll('.step-windows pre').forEach((panel) => { panel.scrollTop = 0; panel.scrollLeft = 0; });
}

function reproducir() {
  detenerRecorrido();
  mostrarPaso(0);
  if (!puedeAnimar()) {
    porId('notaAnimaciones').textContent = 'Usa Paso siguiente o selecciona una capa para recorrer la explicación sin animaciones.';
    return;
  }
  recorrido = window.gsap.timeline({ onComplete: () => { recorrido = null; } });
  nodosFlujo.forEach((nodo, indice) => {
    recorrido.call(() => mostrarPaso(indice), [], indice * 1.8);
    recorrido.fromTo(nodo.querySelector('.flow-dot'), { scale: .85 }, { scale: 1, duration: .45, ease: 'back.out(1.7)', clearProps: 'transform' }, indice * 1.8);
  });
}

porId('reproducirFlujo').addEventListener('click', reproducir);
porId('siguientePaso').addEventListener('click', () => { detenerRecorrido(); mostrarPaso((pasoActual + 1) % nodosFlujo.length); });
nodosFlujo.forEach((nodo, indice) => nodo.addEventListener('click', () => { detenerRecorrido(); mostrarPaso(indice); }));
preferenciaMovimiento.addEventListener('change', () => { if (preferenciaMovimiento.matches) detenerRecorrido(); });

if (puedeAnimar()) {
  window.gsap.from('.reveal', { y: 16, opacity: 0, duration: .55, stagger: .1, ease: 'power2.out', clearProps: 'transform,opacity' });
} else {
  porId('notaAnimaciones').textContent = preferenciaMovimiento.matches
    ? 'Movimiento reducido activado. Usa Paso siguiente o selecciona cualquier capa para explicar el recorrido.'
    : 'GSAP no está disponible. El formulario, las consultas y el recorrido manual siguen funcionando.';
}

cargarTurnos(true);
