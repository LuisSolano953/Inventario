import { EntradasService } from '../services/entradas.service.js';

export const listarEntradas = async (req, res) => {
  try {
    const data = await EntradasService.listar();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const obtenerEntrada = async (req, res) => {
  try {
    const data = await EntradasService.obtener(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Entrada no encontrada' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const detalleEntrada = async (req, res) => {
  try {
    const data = await EntradasService.obtenerDetalles(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const crearEntrada = async (req, res) => {
  try {
    const data = await EntradasService.crear(req.body);
    res.status(201).json({ success: true, id: data.id, numero: data.numero });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const eliminarEntrada = async (req, res) => {
  try {
    await EntradasService.eliminar(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};