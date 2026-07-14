import pool from '../db.js';

/**
 * Validate that a product has at least `requiredQty` units in stock.
 * Returns the current stock. Throws an error if insufficient.
 */
export async function validateStock(productId, requiredQty, conn) {
  const [rows] = await conn.query('SELECT stock FROM productos WHERE id = ?', [productId]);
  if (rows.length === 0) {
    throw new Error(`Producto ${productId} no encontrado`);
  }
  const stock = rows[0].stock;
  if (stock < requiredQty) {
    throw new Error(`Stock insuficiente para el producto ${productId} (disponible: ${stock}, requerido: ${requiredQty})`);
  }
  return stock;
}

/**
 * Calculate totals for a compra (entrada).
 * `detalles` is an array of {producto_id, cantidad, precio_compra, precio_venta}
 * Returns { total, detalleRows }
 */
export function calculateCompraTotals(detalles) {
  let total = 0;
  const detalleRows = detalles.map(d => {
    const subtotal = Number(d.cantidad) * Number(d.precio_compra);
    total += subtotal;
    return {
      producto_id: d.producto_id,
      cantidad: d.cantidad,
      precio_compra: d.precio_compra,
      precio_venta: d.precio_venta,
      subtotal,
    };
  });
  return { total, detalleRows };
}

/**
 * Calculate totals for a venta (salida).
 * For each line we need to fetch the product's purchase price (precio_compra) to store in detalle.
 * `detalles` is an array of {producto_id, cantidad, precio_venta}
 */
export async function calculateVentaTotals(detalles, conn) {
  let total = 0;
  const detalleRows = [];
  for (const d of detalles) {
    const [prodRows] = await conn.query('SELECT precio_compra FROM productos WHERE id = ?', [d.producto_id]);
    if (prodRows.length === 0) {
      throw new Error(`Producto ${d.producto_id} no encontrado`);
    }
    const precio_compra = prodRows[0].precio_compra || 0;
    const subtotal = Number(d.cantidad) * Number(d.precio_venta);
    total += subtotal;
    detalleRows.push({
      producto_id: d.producto_id,
      cantidad: d.cantidad,
      precio_compra,
      precio_venta: d.precio_venta,
      subtotal,
    });
  }
  return { total, detalleRows };
}
