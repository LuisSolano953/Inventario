import { VentasService } from "../services/ventas.service.js";

export const listarVentas = async (req, res) => {
  try {
    const data = await VentasService.listar(req.query);

    res.json(data);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

export const obtenerVenta = async (req, res) => {
  try {
    const data = await VentasService.obtener(req.params.id);
    if (!data) {
      return res.status(404).json({ error: "Venta no encontrada" });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const detalleVenta = async (req, res) => {
  try {
    const data = await VentasService.obtenerDetalles(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const crearVenta = async (req, res) => {
  try {
    const data = await VentasService.crear(req.body);
    res.status(201).json({ success: true, id: data.id, numero: data.numero });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const eliminarVenta = async (req, res) => {
  try {
    await VentasService.eliminar(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
