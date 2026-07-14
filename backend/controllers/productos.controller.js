import { ProductosService } from '../services/productos.service.js';

export const listarProductos = async (req, res) => {
  try {
    const data = await ProductosService.listar();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const productosDisponibles = async (req, res) => {
  try {
    const data = await ProductosService.disponibles();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const obtenerProducto = async (req, res) => {
  try {
    const data = await ProductosService.obtener(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const crearProducto = async (req, res) => {
  try {
    const data = await ProductosService.crear(req.body);
    res.status(201).json({ success: true, id: data.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const actualizarProducto = async (req, res) => {
  try {
    await ProductosService.actualizar(req.params.id, req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const eliminarProducto = async (req, res) => {
  try {
    const hasMov = await ProductosService.countDetalleMovimientos(req.params.id);
    if (hasMov > 0) {
      // Defer to service or request response logic: if it has movements, we can't delete it
      // Instead, we deactivate it (or the controller does it by updating status to 'inactivo')
      await ProductosService.actualizar(req.params.id, {
        ...req.body,
        estado: 'inactivo'
      });
      return res.json({ success: true, deactivated: true, message: 'Producto desactivado por tener movimientos asociados.' });
    }
    const success = await ProductosService.eliminar(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const buscarProducto = async (req, res) => {
  try {
    const { q } = req.query;
    const data = await ProductosService.buscar(q || '');
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};