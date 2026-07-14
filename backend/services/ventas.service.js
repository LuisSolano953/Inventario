import pool from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';

export const VentasService = {
  async listar(filtros = {}) {

  const { desde, hasta } = filtros;

  let where = "";
  let params = [];


  if(desde && hasta){

  where = "WHERE DATE(v.fecha) BETWEEN ? AND ?";

  params.push(desde, hasta);

  }


  const [rows] = await pool.query(`

  SELECT 
  v.id,
  v.numero,
  v.fecha,
  v.total,
  v.cliente,
  v.observacion,

  (SELECT COUNT(*) 
  FROM detalle_ventas 
  WHERE venta_id=v.id
  ) AS cantidad_productos

  FROM ventas v

  ${where}

  ORDER BY v.fecha DESC

  `, params);


  return rows;

  },

  async obtener(id) {
    const [[venta]] = await pool.query(`
      SELECT id, numero, fecha, subtotal, total, metodo_pago, cliente, observacion
      FROM ventas
      WHERE id = ?
    `, [id]);
    return venta;
  },

  async obtenerDetalles(id) {
    const [rows] = await pool.query(`
      SELECT 
        d.id,
        d.producto_id,
        p.codigo,
        p.nombre,
        d.cantidad,
        d.precio_unitario AS precio_venta,
        d.subtotal
      FROM detalle_ventas d
      INNER JOIN productos p ON p.id = d.producto_id
      WHERE d.venta_id = ?
    `, [id]);
    return rows;
  },

  async crear(data) {
    const { metodo_pago, cliente, observacion, productos } = data;
    if (!productos || productos.length === 0) {
      throw new Error('Debe agregar al menos un producto a la venta.');
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const ventaId = uuidv4();
      const numero = 'V-' + Date.now();
      let totalGeneral = 0;

      // 1. Validate stocks and calculate total
      for (const item of productos) {
        const [[prod]] = await conn.query(`
          SELECT stock, nombre FROM productos WHERE id = ?
        `, [item.id]);

        if (!prod) {
          throw new Error(`Producto con ID ${item.id} no encontrado.`);
        }

        if (Number(prod.stock || 0) < Number(item.cantidad)) {
          throw new Error(`Stock insuficiente para el producto: ${prod.nombre}. Disponible: ${prod.stock}, Solicitado: ${item.cantidad}`);
        }

        totalGeneral += Number(item.cantidad) * Number(item.precio);
      }

      // 2. Insert into ventas
      await conn.query(`
        INSERT INTO ventas (id, numero, fecha, subtotal, total, metodo_pago, cliente, observacion)
        VALUES (?, ?, NOW(), ?, ?, ?, ?, ?)
      `, [
        ventaId,
        numero,
        totalGeneral,
        totalGeneral,
        metodo_pago || 'EFECTIVO',
        cliente || null,
        observacion || null
      ]);

      // 3. Create salida movement in movimientos table
      const movimientoId = uuidv4();
      await conn.query(`
        INSERT INTO movimientos (id, numero, tipo, fecha, observacion, total)
        VALUES (?, ?, 'salida', CURDATE(), ?, ?)
      `, [
        movimientoId,
        numero,
        `Venta ${numero}`,
        totalGeneral
      ]);

      // 4. Record details, decrement stock, and update last sale price
      for (const item of productos) {
        const subtotal = Number(item.cantidad) * Number(item.precio);

        // Detail for ventas
        await conn.query(`
          INSERT INTO detalle_ventas (id, venta_id, producto_id, cantidad, precio_unitario, subtotal)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [
          uuidv4(),
          ventaId,
          item.id,
          item.cantidad,
          item.precio,
          subtotal
        ]);

        // Detail for movimientos
        await conn.query(`
          INSERT INTO detalle_movimiento (id, movimiento_id, producto_id, cantidad, precio_unitario, subtotal)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [
          uuidv4(),
          movimientoId,
          item.id,
          item.cantidad,
          item.precio,
          subtotal
        ]);

        // Decrement stock and update ultima_venta price
        await conn.query(`
          UPDATE productos 
          SET 
            stock = stock - ?,
            ultima_venta = ?
          WHERE id = ?
        `, [
          item.cantidad,
          item.precio,
          item.id
        ]);
      }

      await conn.commit();
      return { id: ventaId, numero, total: totalGeneral };
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },

  async eliminar(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Retrieve sale details to revert stock
      const [[venta]] = await conn.query('SELECT numero FROM ventas WHERE id = ?', [id]);
      if (!venta) {
        throw new Error('La venta no existe.');
      }

      const [detalles] = await conn.query(`
        SELECT producto_id, cantidad FROM detalle_ventas WHERE venta_id = ?
      `, [id]);

      // Return stock to inventory (increment stock since canceling sale)
      for (const item of detalles) {
        await conn.query(`
          UPDATE productos 
          SET stock = stock + ?
          WHERE id = ?
        `, [item.cantidad, item.producto_id]);
      }

      // Delete associated movement
      const [[movimiento]] = await conn.query(`
        SELECT id FROM movimientos WHERE observacion = ? OR numero = ?
      `, [`Venta ${venta.numero}`, venta.numero]);

      if (movimiento) {
        await conn.query('DELETE FROM detalle_movimiento WHERE movimiento_id = ?', [movimiento.id]);
        await conn.query('DELETE FROM movimientos WHERE id = ?', [movimiento.id]);
      }

      // Delete details and sale
      await conn.query('DELETE FROM detalle_ventas WHERE venta_id = ?', [id]);
      await conn.query('DELETE FROM ventas WHERE id = ?', [id]);

      await conn.commit();
      return true;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }
};
