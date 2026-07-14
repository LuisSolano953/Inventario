import { ProveedoresService } from '../services/proveedores.service.js';

export const listarProveedores = async (req, res) => {
  try {
    const data = await ProveedoresService.listar();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const obtenerProveedor = async (req, res) => {
  try {
    const data = await ProveedoresService.obtener(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const crearProveedor = async (req, res) => {
  try {
    const data = await ProveedoresService.crear(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const actualizarProveedor = async (req, res) => {
  try {
    const data = await ProveedoresService.actualizar(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const eliminarProveedor = async (req, res) => {
  try {
    await ProveedoresService.eliminar(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
