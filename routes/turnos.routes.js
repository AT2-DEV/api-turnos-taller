// Asocia los endpoints de turnos con las funciones del controlador.
const express = require('express');
const turnosController = require('../controllers/turnos.controller');

const router = express.Router();

router.get('/', turnosController.listar);
router.get('/:id', turnosController.obtenerPorId);
router.post('/', turnosController.crear);

module.exports = router;
