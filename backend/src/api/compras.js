import pool from '../db.js';
import { withTransaction } from '../utils/transaction.js';
import { validateStock, calculateCompraTotals, calculateVentaTotals } from '../utils/validators.js';
import express from 'express';

const router = express.Router();

// POST /api/compras - Register purchase (entrada)
router.post('/', async (req, res) => {
  const { proveedor_id, fecha, observacion, detalles } = req.body;
  if (!proveedor_id || !fecha || !Array.isArray(detalles) || detalles.length === 0) {
    return res.status(400).json({ error: 'Payload incompleto' });
  }
  try {
    const result = await withTransaction(async (conn) => {
      // Calculate totals for each line and overall total
      const { total, detalleRows } = calculateCompraTotals(detalles);

      // Insert movimiento
      const [movResult] = await conn.query(
        `INSERT INTO movimientos (tipo, fecha, observacion, proveedor_id, total) VALUES (?, ?, ?, ?, ?)`,
        ['ENTRADA', fecha, observacion || null, proveedor_id, total]
      );
      const movimientoId = movResult.insertId;

      // Insert each detalle and update stock
      for (const dr of detalleRows) {
        await conn.query(
          `INSERT INTO detalle_movimiento (movimiento_id, producto_id, cantidad, precio_compra, precio_venta, subtotal) VALUES (?, ?, ?, ?, ?, ?)`,
          [movimientoId, dr.producto_id, dr.cantidad, dr.precio_compra, dr.precio_venta, dr.subtotal]
        );
        await conn.query(
          `UPDATE productos SET stock = stock + ? WHERE id = ?`,
          [dr.cantidad, dr.producto_id]
        );
      }
      return { id: movimientoId, total };
    });
    res.status(201).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
