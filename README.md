<!-- Documenta el negocio, las responsabilidades por capa, la instalación y las pruebas reales. -->
# API de turnos de taller automotriz

Taller final de Arquitectura Cliente/Servidor — Ingeniería de Software, CIAF.
API REST con Node.js ≥ 18, Express 4 y CommonJS.
Incluye una interfaz HTML5 con Bootstrap 5, JavaScript nativo y animaciones GSAP
para practicar el flujo cliente/servidor desde el navegador.

## 1. Integrante

| # de lista | Nombre |
| --- | --- |
| 23 | Alejandro Taborda Sepúlveda |

Grupo: jueves. Autor único del proyecto.

## 2. N y recargo

La regla del taller académico toma el número de lista del primer integrante por apellido.
Al existir un único integrante, Alejandro Taborda Sepúlveda es el primero por apellido:
su número de lista en el grupo jueves es **23**, por lo tanto **N = 23**.

```js
const N = 23;
const PORCENTAJE_RECARGO = N * 2; // 46 %.
```

Si `prioritario === true`:

```text
recargo = 23 × 2 % = 46 %
total = precioBase + (precioBase × (46 / 100))
totalPagar = Math.round(total × 100) / 100
```

En cualquier otro caso, `totalPagar = precioBase` y `porcentajeRecargo = 0`.
El cálculo está exclusivamente en `calcularTotal(precioBase, prioritario)`,
exportada por el servicio.

| Precio base (COP) | Prioritario | Porcentaje de recargo | Total a pagar (COP) |
| ---: | :---: | ---: | ---: |
| 350000 | true | 46 % | 511000 |
| 200000 | true | 46 % | 292000 |
| 90000 | false | 0 % | 90000 |

## 3. Descripción del negocio y modelo

El taller automotriz presta servicios de mecánica general: cambio de aceite,
revisión de frenos, sincronización, alineación y balanceo, y diagnóstico.
La API registra los turnos y permite consultar sus datos y el valor del servicio.

La atención prioritaria permite gestionar necesidades urgentes, como una falla de
frenos o un vehículo necesario para trabajar, y aplica un recargo por reorganizar
la atención del taller. En esta API, la prioridad determina la tarifa; la lista
conserva el orden de creación.

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| cliente | string | Sí | Nombre del cliente; no admite texto vacío ni solo espacios. |
| placa | string | Sí | Identificación del vehículo; se almacena con `trim().toUpperCase()`. |
| vehiculo | string | Sí | Marca, línea y modelo del vehículo. |
| servicio | string | Sí | Descripción del servicio solicitado. |
| fechaHora | string | Sí | Fecha ISO del turno, validada con `Date.parse`; ejemplo: `2026-11-27T09:00`. |
| precioBase | number | Sí | Valor base finito y mayor que cero, expresado en COP; no admite números como texto. |
| prioritario | boolean | No | Si se omite, se almacena `false`; si se envía, debe ser `true` o `false`. |
| id | integer | Lo calcula el servidor | Identificador autoincremental desde 1. |
| porcentajeRecargo | number | Lo calcula el servidor | 46 para prioridad, 0 para atención normal. |
| totalPagar | number | Lo calcula el servidor | Precio base con el recargo aplicable; los turnos prioritarios se redondean a dos decimales. |
| creadoEn | string ISO | Lo calcula el servidor | Fecha de creación en UTC, generada con `new Date().toISOString()`. |

Los campos calculados que envíe el cliente se ignoran.
Los turnos se guardan en un arreglo en memoria: al reiniciar se pierden las nuevas
altas y se vuelven a crear estos dos ejemplos mediante la función `crear` del servicio:

| id | Cliente | Placa | Vehículo | Servicio | Fecha y hora | Base (COP) | Prioritario | Total (COP) |
| ---: | --- | --- | --- | --- | --- | ---: | :---: | ---: |
| 1 | Laura Gómez | ABC123 | Chevrolet Spark GT 2019 | Cambio de aceite y filtro | 2026-11-26T08:00 | 120000 | false | 120000 |
| 2 | Carlos Ramírez | XYZ789 | Renault Duster 2021 | Revisión de frenos | 2026-11-26T10:30 | 200000 | true | 292000 |

Las fechas de turno de los ejemplos no incluyen zona horaria y se conservan tal
como se reciben. `creadoEn` sí incluye `Z`, que indica UTC.

## 4. Estructura y responsabilidades

```text
api-turnos-taller/
├── index.js                          # Express, JSON, rutas, errores de entrada, 404 y puerto.
├── routes/
│   └── turnos.routes.js              # Asocia rutas con funciones del controlador.
├── controllers/
│   └── turnos.controller.js          # Valida la entrada y asigna respuestas y códigos HTTP.
├── services/
│   └── turnos.service.js             # Reglas, tarifa, ids, arreglo y ejemplos iniciales.
├── public/
│   ├── index.html                    # Formulario, agenda y laboratorio HTTP.
│   ├── styles.css                    # Estilos responsive y estados de la interfaz.
│   └── app.js                        # fetch, presentación de datos y animaciones GSAP.
├── package.json                      # Metadatos, única dependencia y scripts.
├── package-lock.json                 # Versiones reproducibles generadas por npm.
├── .gitignore                        # Excluye node_modules, .env y logs de npm.
├── pruebas.http                      # Casos para REST Client de VS Code.
└── README.md                         # Documentación y evidencia de ejecución.
```

```text
cliente → index → routes → controller → service → controller → cliente
```

El controlador exporta `validarTurno(body)`, que devuelve un arreglo con todos los
errores encontrados. El servicio no utiliza `req` ni `res`; las rutas solo asocian
endpoints con funciones del controlador.

Los archivos JavaScript comienzan con un comentario en español sobre su
responsabilidad. Los archivos JSON mantienen el formato estándar, que no admite
comentarios.

## 5. Instalación y ejecución

Requisitos: Node.js ≥ 18 y npm.

Desde el directorio que contiene el proyecto:

```sh
cd api-turnos-taller
npm install
npm start
```

Interfaz del taller: **http://localhost:3000**.
API REST: `http://localhost:3000/api/turnos`.
Abre la dirección del servidor, no el archivo HTML directamente. Express sirve
la interfaz y la API desde el mismo origen; no se necesita CORS ni otro servidor.

Para desarrollo con reinicio al modificar archivos:

```sh
npm run dev
```

Para cambiar el puerto en PowerShell:

```powershell
$env:PORT = '3001'
npm start
```

El proyecto utiliza `process.env.PORT || 3000`; no necesita archivo `.env`.
Para volver al puerto predeterminado en esa terminal:

```powershell
Remove-Item Env:PORT -ErrorAction SilentlyContinue
```

Las dependencias directas son `express`, de la rama 4, y `swagger-ui-express`
para la documentación interactiva local. El archivo de bloqueo registra las
versiones reproducibles.

Durante la verificación, la primera extracción de dependencias en Google Drive
falló con `EBADF`. Se ejecutó `npm install` en una carpeta temporal local y se
copiaron las dependencias al proyecto; después, `npm install` en el propio proyecto
terminó correctamente, con 69 paquetes auditados y 0 vulnerabilidades reportadas.
Si Google Drive presenta ese error en una instalación nueva, copia el proyecto a
una carpeta local y ejecuta allí los comandos de instalación.

## 6. Endpoints y códigos HTTP

| Método | Ruta | Código | Respuesta |
| --- | --- | ---: | --- |
| GET | /api/turnos | 200 | Arreglo completo de turnos. |
| GET | /api/turnos/:id | 200 | Turno encontrado. |
| GET | /api/turnos/:id | 404 | `{"error":"No existe un turno con id X"}`; también para ids no numéricos. |
| POST | /api/turnos | 201 | Turno creado con los campos calculados. |
| POST | /api/turnos | 400 | `{"error":"Datos inválidos","detalles":[...]}` con todos los errores de validación. |
| Cualquiera | Cuerpo JSON mal formado | 400 | `{"error":"JSON mal formado"}`. |
| Cualquiera | Otra ruta o método no implementado | 404 | `{"error":"Recurso no encontrado","ruta":"..."}`. |

Los campos obligatorios ausentes, nulos o vacíos producen un error por campo.
Los errores de tipo, fecha, precio y prioridad también se acumulan.
Un cuerpo de tipo arreglo es rechazado por el controlador. Al usar
`app.use(express.json())`, Express aplica su modo estricto y rechaza JSON
primitivo, como `null` o `"texto"`, con 400 antes de llegar al controlador.
El controlador también valida por sí mismo que el cuerpo sea un objeto.

Los errores de entrada del parser, como un cuerpo demasiado grande, y las URLs
mal codificadas se convierten en 400 JSON con `{"error":"Solicitud inválida"}`.
La validación de fechas usa `Date.parse`, tal como exige el taller;
no agrega restricciones de fechas futuras ni de disponibilidad de agenda.

## 7. Peticiones y respuestas reales

Las siguientes respuestas se capturaron al ejecutar la API el **22 de noviembre
de 2026, zona America/Bogota**, con Node.js 24.21.0 y Express 4.22.3.
Los valores de `creadoEn` están en UTC y cambian al repetir las pruebas.
Para obtener id 3 en el primer POST, inicia el servidor y ejecuta los ejemplos
en el orden indicado.

### POST válido: 201 Created

```http
POST http://localhost:3000/api/turnos
Content-Type: application/json

{
  "cliente": "Andrés Ríos",
  "placa": "hjk456",
  "vehiculo": "Mazda 3 2020",
  "servicio": "Sincronización",
  "fechaHora": "2026-11-27T09:00",
  "precioBase": 350000,
  "prioritario": true
}
```

Respuesta real, HTTP **201**:

```json
{
  "id": 3,
  "cliente": "Andrés Ríos",
  "placa": "HJK456",
  "vehiculo": "Mazda 3 2020",
  "servicio": "Sincronización",
  "fechaHora": "2026-11-27T09:00",
  "precioBase": 350000,
  "prioritario": true,
  "porcentajeRecargo": 46,
  "totalPagar": 511000,
  "creadoEn": "2026-11-23T01:21:04.226Z"
}
```

### POST inválido: 400 Bad Request

```http
POST http://localhost:3000/api/turnos
Content-Type: application/json

{
  "cliente": "Pedro Pérez",
  "servicio": "Diagnóstico",
  "fechaHora": "2026-11-27T08:30",
  "precioBase": -50000,
  "prioritario": "si"
}
```

Respuesta real, HTTP **400**, con exactamente cuatro detalles:

```json
{
  "error": "Datos inválidos",
  "detalles": [
    "El campo \"placa\" es obligatorio",
    "El campo \"vehiculo\" es obligatorio",
    "El campo \"precioBase\" debe ser mayor que cero",
    "El campo \"prioritario\" debe ser true o false"
  ]
}
```

### Turno inexistente: 404 Not Found

```http
GET http://localhost:3000/api/turnos/99
```

Respuesta real, HTTP **404**:

```json
{
  "error": "No existe un turno con id 99"
}
```

### Comandos curl

En Bash, Git Bash o una terminal Unix; `-i` muestra el código HTTP y los encabezados:

```sh
curl -i http://localhost:3000/api/turnos
curl -i http://localhost:3000/api/turnos/2
curl -i http://localhost:3000/api/turnos/99
curl -i http://localhost:3000/api/turnos/abc

curl -i -X POST http://localhost:3000/api/turnos \
  -H 'Content-Type: application/json' \
  --data-binary '{"cliente":"Andrés Ríos","placa":"hjk456","vehiculo":"Mazda 3 2020","servicio":"Sincronización","fechaHora":"2026-11-27T09:00","precioBase":350000,"prioritario":true}'

curl -i -X POST http://localhost:3000/api/turnos \
  -H 'Content-Type: application/json' \
  --data-binary '{"cliente":"Pedro Pérez","servicio":"Diagnóstico","fechaHora":"2026-11-27T08:30","precioBase":-50000,"prioritario":"si"}'
```

En Windows PowerShell, usa `curl.exe` para evitar el alias `curl`.
El envío por entrada estándar conserva las comillas JSON; configura UTF-8 para
los nombres con tildes:

```powershell
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
curl.exe -i http://localhost:3000/api/turnos/99

@'
{
  "cliente": "Andrés Ríos",
  "placa": "hjk456",
  "vehiculo": "Mazda 3 2020",
  "servicio": "Sincronización",
  "fechaHora": "2026-11-27T09:00",
  "precioBase": 350000,
  "prioritario": true
}
'@ | curl.exe -i -X POST http://localhost:3000/api/turnos -H 'Content-Type: application/json' --data-binary '@-'

@'
{
  "cliente": "Pedro Pérez",
  "servicio": "Diagnóstico",
  "fechaHora": "2026-11-27T08:30",
  "precioBase": -50000,
  "prioritario": "si"
}
'@ | curl.exe -i -X POST http://localhost:3000/api/turnos -H 'Content-Type: application/json' --data-binary '@-'
```

También puedes abrir `pruebas.http` con la extensión **REST Client** de VS Code
y ejecutar sus peticiones con **Send Request**. Los casos 01 a 12 corresponden a
la verificación obligatoria; los siguientes cubren validaciones adicionales.

## 8. Verificación ejecutada

Se inició el servidor en segundo plano y se ejecutaron **25 solicitudes reales
mediante curl.exe**, comprobando el código HTTP y el contenido de las respuestas.
Todos los casos pasaron.

| Caso | Código esperado | Código obtenido |
| --- | ---: | ---: |
| GET lista inicial | 200 | 200 |
| GET turno 2 | 200 | 200 |
| GET id inexistente | 404 | 404 |
| GET id no numérico | 404 | 404 |
| POST prioritario 350000 | 201 | 201 |
| POST sin prioritario 90000 | 201 | 201 |
| POST inválido con cuatro detalles | 400 | 400 |
| POST precio texto y fecha inválida | 400 | 400 |
| POST JSON roto | 400 | 400 |
| POST sin body | 400 | 400 |
| GET ruta inexistente | 404 | 404 |
| GET final obligatorio: servidor disponible | 200 | 200 |
| POST arreglo | 400 | 400 |
| POST objeto vacío | 400 | 400 |
| POST vacíos, nulos y tipos incorrectos | 400 | 400 |
| POST null | 400 | 400 |
| POST texto primitivo | 400 | 400 |
| POST precio no finito | 400 | 400 |
| POST precio cero | 400 | 400 |
| DELETE no implementado | 404 | 404 |
| GET id parcialmente numérico | 404 | 404 |
| GET id decimal | 404 | 404 |
| GET URL mal codificada | 400 | 400 |
| POST redondeo y campos calculados protegidos | 201 | 201 |
| GET final después de entradas erróneas | 200 | 200 |

También se comprobó que los errores no agregan turnos ni consumen ids, que la
placa se normaliza, que los campos calculados no pueden ser sustituidos por el
cliente y que el total prioritario de 100.01 queda en 146.01.

El GET del caso 12 devolvió cuatro turnos; el último GET devolvió cinco, después
de la creación adicional del caso de redondeo. No hubo respuestas 500 ni caídas
durante estas pruebas.

Se revisó la sintaxis de los cuatro archivos JavaScript con `node --check`.
`npm ls --depth=0` confirmó que Express es la única dependencia directa.

### Control de versiones

Se inicializó un repositorio en la carpeta `api-turnos-taller`, con la rama
`main`, y se preparó la entrega con:

```sh
git init -b main
git add .
git commit -m "feat: API REST por capas para turnos de taller automotriz (N=23, recargo 46%)"
```

La regla `node_modules/` de `.gitignore` excluye las dependencias instaladas.
Para comprobar que no quedaron versionadas:

```sh
git ls-files node_modules
git check-ignore node_modules/express/package.json
git status --short
```

El primer comando no debe mostrar archivos, el segundo debe mostrar la ruta
ignorada y el tercero debe quedar vacío tras el commit.

## 9. Interfaz y laboratorio para la clase

La carpeta `public` amplía la estructura del taller original para agregar el
frontend solicitado. No cambia las tres capas de la API ni sus validaciones.
En `index.js` solo se añadió la importación del módulo nativo `node:path` y el
middleware `express.static(path.join(__dirname, 'public'))`, después de las rutas
de la API y antes del 404 general.

| Archivo agregado | Responsabilidad |
| --- | --- |
| `public/index.html` | Formulario de creación, tabla de turnos, consulta por id y panel didáctico. |
| `public/styles.css` | Presentación, colores, adaptación a móvil y estados visuales de las capas. |
| `public/app.js` | Peticiones con `fetch`, mensajes, representación de respuestas y recorrido con GSAP. |

Bootstrap **5.3.9** y GSAP **3.15.0** se cargan por CDN, con versión fija y
verificación de integridad. No se agregaron dependencias de npm ni herramientas
de compilación. El acceso al CDN requiere internet. Se usa el CSS de Bootstrap;
la interfaz no necesita sus componentes JavaScript ni Popper.

### Cómo utilizarla

1. Ejecuta `npm start` y abre **http://localhost:3000**. La agenda consulta
   `GET /api/turnos` y muestra los dos ejemplos al iniciar un servidor nuevo.
2. Completa los campos y pulsa **Crear turno**. El navegador envía
   `precioBase` como número y `prioritario` como booleano. Si el precio está
   vacío, envía `null` para que la API lo identifique como obligatorio.
3. El servidor calcula id, recargo, total y fecha de creación. La pantalla usa
   esos valores sin recalcular tarifas. Tras el 201, añade el turno a la agenda
   cargada y limpia el formulario. No realiza otra petición automática que
   oculte el POST en el panel de la última petición.
4. Escribe un id y pulsa **Consultar** para mostrar un turno individual.
   **Actualizar** vuelve a consultar y mostrar la agenda completa del servidor.
5. Ante un 400, se muestran todos los detalles y se conservan los campos del
   formulario para corregirlos. Un 404 muestra el mensaje de la API y un estado
   sin resultados. Un fallo de red muestra **Sin respuesta HTTP**, sin inventar
   un código del servidor, y permite reintentar.
6. En **El viaje de tu petición**, observa la última petición, su cuerpo JSON,
   la respuesta real y su código HTTP. Puedes reproducir el recorrido, avanzar
   con **Paso siguiente** o seleccionar directamente una capa.

Mientras una petición está en curso se deshabilitan los controles de envío
para evitar solicitudes simultáneas y duplicados accidentales. Los datos del
usuario y los errores se insertan como texto, sin interpretar HTML.

El recorrido visual es **explicativo**: representa las responsabilidades de las
capas usando el resultado de la petición, sin instrumentar ni medir la ejecución
interna del servidor. Para el 400 del formulario señala que se omite el servicio.

### Animaciones y accesibilidad

GSAP anima la entrada de los paneles, los avisos, la activación de prioridad, el
turno recién creado y la secuencia de las siete capas. Las animaciones no retrasan
las peticiones ni participan en los cálculos. Al avanzar manualmente o iniciar
una nueva petición se detiene el recorrido anterior.

Se respeta `prefers-reduced-motion`: el recorrido sigue disponible paso a paso
sin animación. Si GSAP no carga, funcionan el formulario, las consultas y el
recorrido manual. La interfaz incluye etiquetas, estados accesibles, foco
visible y regiones desplazables para la tabla y el recorrido en pantallas pequeñas.

### Verificación de la integración

Se ejecutaron nuevamente los **25 casos HTTP originales**, todos correctos, y
se probó la interfaz en Chrome mediante automatización de navegador sobre un
servidor aislado. Las pruebas no agregaron turnos a la instancia de demostración.

| Comprobación | Resultado |
| --- | --- |
| HTML 200, turnos iniciales y carga real de Bootstrap/GSAP desde CDN | Correcto |
| POST desde el formulario: número, booleano, 201 y total 511000 | Correcto |
| Recorrido GSAP automático, avance manual y selección de capas | Correcto |
| Consulta por id con 200 y actualización de la lista completa | Correcto |
| Consulta inexistente con 404 y mensaje de la API | Correcto |
| 400 con todos los detalles, conservación del formulario y explicación del servicio omitido | Correcto |
| Formulario vacío: seis errores obligatorios | Correcto |
| Contenido HTML del usuario presentado como texto | Correcto |
| Fallo de red simulado y recuperación sin recargar la página | Correcto |
| Vista móvil de 390 px sin desbordamiento horizontal de la página | Correcto |
| Preferencia de movimiento reducido | Correcto |
| Fallo simulado del CDN de GSAP, con consultas y recorrido manual operativos | Correcto |
| Sin excepciones JavaScript en la sesión principal | Correcto |

En esta primera integración, Express era la única dependencia. La ampliación
descrita a continuación agrega Swagger UI. Las rutas de negocio, el controlador
y el servicio mantienen su implementación.

## 10. Recorrido por paso, presentación y clientes HTTP

La versión actual distingue dos vistas en el laboratorio:

- **Qué ocurre en este paso** cambia ambos paneles al seleccionar una capa o
  avanzar. Muestra acción, entrada, decisión y resultado según la última operación.
- **Ver última petición y respuesta reales** conserva el intercambio HTTP ya
  realizado. Cambiar de paso no vuelve a enviar la petición ni pausa el servidor.

Los fragmentos son una reconstrucción didáctica basada en el código y en la
respuesta observada, no instrumentación ni logs del backend. Un 400 de validación
omite el servicio; un error del parser omite rutas, controlador y servicio; un
404 por id sí consulta el servicio. Sin respuesta JSON no se afirma qué capas del
servidor se ejecutaron. El resumen HTTP no pretende ser una captura de red completa.

### Presentación

Abre **http://localhost:3000/presentacion.html** o pulsa **Presentación**
en el inicio. Incluye diez diapositivas, navegación con botones y teclado,
pantalla completa, preguntas frecuentes y referencias. Las imágenes integradas
son estáticas; el archivo PowerPoint conserva las animaciones de las diapositivas
originales que no se sustituyeron.

El PowerPoint revisado está en
`public/material/Del_formulario_al_servidor_revisada.pptx`. La copia de origen
permanece intacta. Se corrigieron la afirmación sobre reordenamiento de agenda,
los JSON parciales y las capturas del laboratorio anterior. Se añadieron Postman
y Swagger. Los datos en memoria y el alcance académico se explican explícitamente.

### Swagger UI y contrato OpenAPI

- Interfaz: **http://localhost:3000/api-docs/**.
- Contrato OpenAPI 3.0.3: **http://localhost:3000/openapi.json**.
- Fuente: `docs/openapi.json`.

Expande una operación, pulsa **Try it out** y **Execute**. La sección
**Server response** contiene la respuesta real; los ejemplos son ilustrativos.
El contrato usa el mismo origen, por lo que también funciona si cambias `PORT`.
Swagger y sus recursos se sirven localmente. La documentación describe la API;
la validación efectiva sigue en el controlador y en el parser de Express.

### Colección Postman

Descarga **Postman** desde la presentación o importa directamente
`public/material/turnos.postman_collection.json`.

1. Inicia el servidor y usa Postman de escritorio, o la versión web con un
   agente local compatible para acceder a `localhost`.
2. Revisa la variable de colección `baseUrl`, inicialmente `http://localhost:3000`.
3. Ejecuta las peticiones de **01 a 10** con **Run collection**. La colección
   registra la cantidad inicial y captura el id de la creación; no supone id 3.
4. Evita otras creaciones mientras corre la colección: sus pruebas comparan
   cantidades e ids. Después pulsa **Actualizar** en la agenda para comprobar que
   el navegador también ve los turnos creados desde Postman.

El formulario inválido produce **tres** detalles. El ejemplo de Postman/Swagger
agrega `prioritario: "si"` y produce **cuatro**. El JSON roto se envía como texto
desde Postman; el formulario siempre serializa mediante `JSON.stringify`.

### Comprobaciones de esta ampliación

- `npm test`: **8 pruebas de regresión** del recorrido, incluidas capas omitidas,
  estado vacío, desconexión y respuesta no JSON.
- Colección ejecutada con Newman sobre una instancia aislada: **10 peticiones,
  31 aserciones, sin fallos**.
- Contrato validado con Swagger Parser: **OpenAPI 3.0.3 válido**.
- Comprobación del DOM con jsdom y peticiones reales: siete entradas/salidas
  distintas, intercambio conservado, creación, validación, 404, errores de red,
  respuesta no JSON y recuperación; también navegación de las diez diapositivas,
  imágenes y recursos complementarios.
- PowerPoint abierto y renderizado mediante su conversor nativo; se revisaron
  las diez diapositivas y se validó la estructura del archivo contra el original.

La revisión interactiva de ventanas se detuvo a petición del usuario mediante
Escape. Esta ampliación no acredita una nueva revisión visual del navegador en
pantalla móvil; las pruebas del DOM no comprueban el diseño visual.

Para regenerar el archivo PowerPoint desde el original de ocho diapositivas,
usa Python con `python-pptx` y ejecuta:

```powershell
python scripts/preparar-presentacion.py 'C:/Users/aleja/Desktop/Del_formulario_al_servidor.pptx'
```

Después de regenerarlo, exporta sus diez diapositivas como PNG y actualiza
`public/material/diapositivas/diapositiva-01.png` a `diapositiva-10.png` para
mantener la presentación web sincronizada. Este proceso de edición es opcional;
para ejecutar el proyecto solo necesitas Node.js y sus dependencias de npm.

Referencias: [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express),
[especificación OpenAPI 3.0.3](https://spec.openapis.org/oas/v3.0.3.html),
[importación en Postman](https://learning.postman.com/docs/getting-started/importing-and-exporting/importing-data/)
y [pruebas de respuestas en Postman](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts).
