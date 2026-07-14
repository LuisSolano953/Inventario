import express from 'express';
import {
  listarProductos,
  productosDisponibles,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  buscarProducto
} from '../controllers/productos.controller.js';

const router = express.Router();

router.get('/', listarProductos);
router.get('/disponibles', productosDisponibles);
router.get('/buscar', buscarProducto);
router.get('/:id', obtenerProducto);
router.post('/', crearProducto);
router.put('/:id', actualizarProducto);
router.delete('/:id', eliminarProducto);

export default router;