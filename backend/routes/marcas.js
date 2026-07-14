import express from 'express';
import {
  listarMarcas,
  obtenerMarca,
  crearMarca,
  actualizarMarca,
  eliminarMarca
} from '../controllers/marcas.controller.js';

const router = express.Router();

router.get('/', listarMarcas);
router.get('/:id', obtenerMarca);
router.post('/', crearMarca);
router.put('/:id', actualizarMarca);
router.delete('/:id', eliminarMarca);

export default router;