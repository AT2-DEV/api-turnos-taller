// Reconstruye cada capa a partir de la última operación; no ejecuta ni instrumenta el servidor.
(function (raiz) {
  'use strict';
  const json = (valor) => JSON.stringify(valor, null, 2);

  function pasos(operacion) {
    if (!operacion) return Array.from({ length: 7 }, (_, indice) => ({
      titulo: 'Primero realiza una petición',
      texto: 'Pulsa Actualizar, consulta un id o crea un turno para recorrer una operación real.',
      entrada: 'Sin operación seleccionada.', salida: 'Los datos de este paso aparecerán después de recibir una respuesta.',
      origen: 'SIN PETICIÓN', destino: 'SIN RESULTADO', estado: `Paso ${indice + 1} · sin datos`, omitido: false,
    }));

    const { metodo, ruta, cuerpo, datos, estado, errorRed, respuestaNoJson } = operacion;
    const esPost = metodo === 'POST';
    const jsonRoto = estado === 400 && datos?.error === 'JSON mal formado';
    const rechazado = esPost && estado === 400;
    const prefijo = '/api/turnos';
    const id = ruta.startsWith(`${prefijo}/`) ? decodeURIComponent(ruta.slice(prefijo.length + 1)) : null;
    const funcion = esPost ? 'crear' : id !== null ? 'obtenerPorId' : 'listar';
    const http = `${metodo} ${ruta}\nAccept: application/json${cuerpo === undefined ? '' : `\nContent-Type: application/json\n\n${json(cuerpo)}`}`;
    const sinServidor = Boolean(errorRed || respuestaNoJson);
    const resultadoServicio = estado === 404 ? 'undefined  // No se encontró el turno.' : json(datos);
    const paso = (titulo, texto, origen, entrada, destino, salida, etiqueta, omitido = false) => ({ titulo, texto, origen, entrada, destino, salida, estado: etiqueta, omitido });
    const resultado = [
      paso('Todo empieza en el cliente', esPost ? 'El navegador toma los campos. Convierte el precio a número y la prioridad a booleano; la tarifa se calcula en el servicio.' : 'El navegador prepara una consulta: Actualizar pide la lista; Consultar agrega el id a la ruta.',
        'CLIENTE · ACCIÓN', esPost ? 'Enviar el formulario «Nuevo turno».' : id !== null ? `Consultar el id: ${id}` : 'Cargar o actualizar la agenda.',
        'DATOS PREPARADOS', esPost ? json(cuerpo) : json({ metodo, ruta, cuerpo: 'Sin cuerpo en esta consulta GET' }), 'Preparación en el navegador'),
      paso('La petición llega a Express', 'fetch envía HTTP. En index.js, express.json() interpreta el cuerpo JSON antes de pasar a las rutas.',
        'CLIENTE · HTTP', http, 'EXPRESS · ENTRADA', jsonRoto ? 'express.json() rechaza el JSON mal formado.\nEl middleware de errores responde 400.' : esPost ? `req.method = "POST"\nreq.originalUrl = "${ruta}"\nreq.body = ${json(cuerpo)}` : `req.method = "GET"\nreq.originalUrl = "${ruta}"\nSin cuerpo JSON.`, jsonRoto ? 'Error en el parser' : 'Entrada HTTP'),
      paso('La ruta selecciona el controlador', 'index.js monta el router en /api/turnos. La ruta combina método y URL; no valida campos ni calcula tarifas.',
        'RUTAS · COINCIDENCIA', `app.use('/api/turnos', turnosRoutes);\nrouter.${esPost ? 'post' : 'get'}('${id !== null ? '/:id' : '/'}', turnosController.${funcion});`,
        'CONTROLADOR · DESTINO', `turnosController.${funcion}(req, res)${id !== null ? `\nreq.params.id = ${json(id)}` : ''}`, 'Enrutamiento'),
      paso('El controlador revisa la entrada', esPost ? rechazado ? 'validarTurno acumula los errores. El controlador responde 400 sin llamar al servicio.' : 'validarTurno revisa campos, tipos, fecha y precio. Al aprobar la entrada, el controlador llama al servicio.' : 'El controlador pide la lista o convierte el id a número. Después asigna el código HTTP.',
        'CONTROLADOR · ENTRADA', esPost ? `validarTurno(req.body)\n\n${json(cuerpo)}` : id !== null ? `Number(req.params.id) = ${String(Number(id))}` : 'listar(req, res)',
        'CONTROLADOR · DECISIÓN', esPost ? rechazado ? `Errores de validación:\n${json(datos.detalles)}\n\nreturn res.status(400).json({ error, detalles });` : 'errores = []\nconst turno = turnosService.crear(req.body);' : `turnosService.${funcion}(${id !== null ? 'Number(req.params.id)' : ''});`, rechazado ? 'Validación rechazada' : 'Delegación al servicio'),
      paso(rechazado ? 'El servicio se omite' : 'El servicio resuelve la operación', rechazado ? 'La validación detuvo esta creación: no se guarda un turno ni se consume un id.' : esPost ? 'El servicio genera el id, normaliza la placa, aplica el recargo y guarda en turnos[]. Este panel muestra el resultado recibido; no recalcula la tarifa.' : 'El servicio consulta turnos[], un arreglo en memoria. No usa req ni res y no asigna códigos HTTP.',
        'SERVICIO · OPERACIÓN', rechazado ? 'turnosService.crear() no se invoca.' : `turnosService.${funcion}(${esPost ? 'datosValidados' : id !== null ? String(Number(id)) : ''})${esPost ? '\n\nN = 23; porcentajeRecargo = 46 si hay prioridad.\ncalcularTotal(precioBase, prioritario)\nplaca.trim().toUpperCase()\nturnos.push(turno)' : ''}`,
        'SERVICIO · RESULTADO', rechazado ? 'Sin escritura.\nSin nuevo id.\nEl arreglo conserva sus registros.' : `Valor devuelto al controlador:\n${resultadoServicio}`, rechazado ? 'Omitido por validación' : 'Resultado del servicio', rechazado),
      paso('El controlador responde con JSON', 'El controlador elige el estado HTTP y Express serializa la respuesta. 200: consulta; 201: creación; 400: entrada inválida; 404: recurso inexistente.',
        'SERVIDOR · RESPUESTA HTTP', estado ? `HTTP ${estado} ${operacion.textoEstado || ''}\nContent-Type: application/json`.trim() : 'Sin respuesta HTTP',
        'CUERPO · RESPUESTA REAL', respuestaNoJson ? operacion.textoRespuesta : errorRed || json(datos), estado ? `Respuesta HTTP ${estado}` : 'Sin respuesta HTTP'),
      paso('El navegador presenta el resultado', 'El cliente lee el JSON y presenta el turno, la lista o los errores. Cambiar de paso solo recorre esta explicación; no vuelve a enviar la petición.',
        'CLIENTE · RESULTADO RECIBIDO', errorRed || (respuestaNoJson ? operacion.textoRespuesta : json(datos)),
        'PANTALLA · ACCIÓN', sinServidor ? 'Mostrar el error y permitir reintentar.' : estado >= 400 ? `${datos.error}\n${(datos.detalles || []).join('\n')}\nConservar el formulario si falló una creación.` : esPost ? `Agregar el turno #${datos.id} a la tabla.\nMostrar totalPagar recibido: ${datos.totalPagar} COP.\nLimpiar el formulario.` : Array.isArray(datos) ? `Mostrar ${datos.length} turnos en la agenda.` : `Mostrar el turno #${datos.id}.`, 'Presentación en el cliente'),
    ];
    if (jsonRoto || sinServidor) {
      for (const indice of (sinServidor ? [1, 2, 3, 4] : [2, 3, 4])) {
        resultado[indice].omitido = true;
        resultado[indice].titulo = sinServidor ? 'No hay evidencia de ejecución de esta capa' : 'Esta capa se omite por el error de JSON';
        resultado[indice].texto = sinServidor ? 'No se recibió una respuesta JSON de la API. El recorrido no puede asegurar qué ocurrió dentro del servidor.' : 'El error del parser se produjo antes del router. El middleware de errores de index.js genera la respuesta.';
        resultado[indice].entrada = sinServidor ? 'No hay evidencia de ejecución de esta capa.' : 'El parser detuvo la solicitud antes de esta capa.';
        resultado[indice].salida = sinServidor ? 'No se puede afirmar si el servidor recibió o procesó la petición.' : 'No se ejecuta para este error de JSON.';
        resultado[indice].estado = sinServidor ? 'Sin evidencia del servidor' : 'Omitido por error de JSON';
      }
      if (sinServidor) {
        resultado[5].titulo = respuestaNoJson ? 'La respuesta no es JSON de la API' : 'No se recibió respuesta HTTP';
        resultado[5].texto = 'Se conserva lo observado por el cliente, sin atribuir una respuesta a las capas internas.';
        resultado[6].texto = 'El cliente muestra el error y permite reintentar. No se puede deducir si hubo cambios en el servidor.';
      }
    }
    return resultado;
  }
  raiz.RecorridoTurnos = { pasos };
  if (typeof module !== 'undefined' && module.exports) module.exports = { pasos };
}(typeof window !== 'undefined' ? window : globalThis));
