import express from 'express';
import {
  listarVentas,
  obtenerVenta,
  detalleVenta,
  crearVenta,
  eliminarVenta
} from '../controllers/ventas.controller.js';

const router = express.Router();

router.get('/', listarVentas);
router.get('/:id', obtenerVenta);
router.get('/:id/detalles', detalleVenta);
router.post('/', crearVenta);
router.delete('/:id', eliminarVenta);

export default router;