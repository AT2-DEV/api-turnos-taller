<!-- Documenta el negocio, las responsabilidades por capa, la instalación y las pruebas reales. -->
# API de turnos de taller automotriz

Taller final de Arquitectura Cliente/Servidor — Ingeniería de Software, CIAF.
API REST con Node.js ≥ 18, Express 4 y CommonJS.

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

Dirección predeterminada: `http://localhost:3000/api/turnos`.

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

La única dependencia directa es `express`, de la rama 4. El archivo de bloqueo
registra Express 4.22.3 en esta entrega.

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
