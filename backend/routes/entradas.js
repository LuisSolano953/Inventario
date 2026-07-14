import express from 'express';
import {
  listarEntradas,
  obtenerEntrada,
  detalleEntrada,
  crearEntrada,
  eliminarEntrada
} from '../controllers/entradas.controller.js';

const router = express.Router();

router.get('/', listarEntradas);
router.get('/:id', obtenerEntrada);
router.get('/:id/detalles', detalleEntrada);
router.post('/', crearEntrada);
router.delete('/:id', eliminarEntrada);

export default router;