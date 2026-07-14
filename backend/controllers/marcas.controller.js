import { MarcasService } from '../services/marcas.service.js';

export const listarMarcas = async (req, res) => {
  try {
    const data = await MarcasService.listar();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const obtenerMarca = async (req, res) => {
  try {
    const data = await MarcasService.obtener(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Marca no encontrada' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const crearMarca = async (req, res) => {
  try {
    const data = await MarcasService.crear(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const actualizarMarca = async (req, res) => {
  try {
    const data = await MarcasService.actualizar(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const eliminarMarca = async (req, res) => {
  try {
    await MarcasService.eliminar(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
