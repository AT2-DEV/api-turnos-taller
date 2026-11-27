// Inicializa Express, monta las rutas y maneja recursos inexistentes y errores de entrada.
const express = require('express');
const path = require('node:path');
const turnosRoutes = require('./routes/turnos.routes');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./docs/openapi.json');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/turnos', turnosRoutes);
app.get('/openapi.json', (req, res) => res.json(openapi));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi, {
  customSiteTitle: 'API de turnos · Swagger',
  swaggerOptions: { validatorUrl: null, persistAuthorization: false },
}));
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res) => {
  res.status(404).json({
    error: 'Recurso no encontrado',
    ruta: req.originalUrl,
  });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }

  // También devuelve JSON ante errores de lectura del cuerpo o de codificación de la URL.
  if (err.status >= 400 && err.status < 500) {
    return res.status(400).json({ error: 'Solicitud inválida' });
  }

  return next(err);
});

app.listen(PORT, () => {
  console.log(`API de turnos disponible en http://localhost:${PORT}/api/turnos`);
});
