import { CategoriasService } from '../services/categorias.service.js';

export const listarCategorias = async (req, res) => {
  try {
    const data = await CategoriasService.listar();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const obtenerCategoria = async (req, res) => {
  try {
    const data = await CategoriasService.obtener(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const crearCategoria = async (req, res) => {
  try {
    const data = await CategoriasService.crear(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const actualizarCategoria = async (req, res) => {
  try {
    const data = await CategoriasService.actualizar(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const eliminarCategoria = async (req, res) => {
  try {
    await CategoriasService.eliminar(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
