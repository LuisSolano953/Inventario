import { withTransaction } from '../utils/transaction.js';
import pool from '../db.js';
import { validateStock, calculateVentaTotals } from '../utils/validators.js';
import express from 'express';

const router = express.Router();

// POST /api/ventas - Register a sale (salida)
router.post('/', async (req, res) => {
  const { fecha, observacion, detalles } = req.body;
  if (!fecha || !Array.isArray(detalles) || detalles.length === 0) {
    return res.status(400).json({ error: 'Payload incompleto' });
  }
  try {
    const result = await withTransaction(async (conn) => {
      // Validate stock and compute totals (includes fetching compra price for each product)
      const { total, detalleRows } = await calculateVentaTotals(detalles, conn);

      // Insert movimiento of type VENTA (proveedor_id null)
      const [movResult] = await conn.query(
        `INSERT INTO movimientos (tipo, fecha, observacion, total) VALUES (?, ?, ?, ?)`,
        ['VENTA', fecha, observacion || null, total]
      );
      const movimientoId = movResult.insertId;

      // Insert each detalle and update stock (decrement)
      for (const dr of detalleRows) {
        // Ensure sufficient stock before decrement
        await validateStock(dr.producto_id, dr.cantidad, conn);
        await conn.query(
          `INSERT INTO detalle_movimiento (movimiento_id, producto_id, cantidad, precio_compra, precio_venta, subtotal) VALUES (?, ?, ?, ?, ?, ?)`,
          [movimientoId, dr.producto_id, dr.cantidad, dr.precio_compra, dr.precio_venta, dr.subtotal]
        );
        await conn.query(
          `UPDATE productos SET stock = stock - ? WHERE id = ?`,
          [dr.cantidad, dr.producto_id]
        );
      }
      return { id: movimientoId, total };
    });
    res.status(201).json(result);
  } catch (err) {
    console.error('Error al registrar venta:', err);
    // If it's a stock error, send 409 Conflict
    if (err.message && err.message.includes('Stock insuficiente')) {
      return res.status(409).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

export default router;
