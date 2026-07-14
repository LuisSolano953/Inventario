import pool from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';

export const ProductosService = {
  async listar() {
    const [rows] = await pool.query(`
      SELECT p.*, 
             c.nombre AS categoria, 
             m.nombre AS marca, 
             pr.nombre AS proveedor
      FROM productos p
      LEFT JOIN categoria c ON c.id = p.categoria_id
      LEFT JOIN marcas m ON m.id = p.marca_id
      LEFT JOIN proveedores pr ON pr.id = p.proveedor_id
      ORDER BY p.nombre ASC
    `);
    return rows;
  },

  async disponibles() {
    const [rows] = await pool.query(`
      SELECT id, codigo, nombre, precio_compra, precio_venta, stock, stock_minimo, costo_promedio, ultima_compra, ultima_venta, estado
      FROM productos
      WHERE estado = 'activo'
      ORDER BY nombre ASC
    `);
    return rows;
  },

  async obtener(id) {
    const [[producto]] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
    return producto;
  },

  async crear(data) {
    const id = uuidv4();
    const {
      codigo,
      nombre,
      descripcion,
      categoria_id,
      marca_id,
      proveedor_id,
      precio_compra,
      precio_venta,
      stock_minimo,
      estado
    } = data;

    // Al crear un producto, stock inicia en 0 y no se puede modificar directamente
    const stock = 0;
    const costo_promedio = precio_compra || 0;

    await pool.query(`
      INSERT INTO productos (
        id, codigo, nombre, descripcion, categoria_id, marca_id, proveedor_id,
        precio_compra, precio_venta, stock, stock_minimo, estado, costo_promedio, ultima_compra, ultima_venta
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
    `, [
      id,
      codigo,
      nombre,
      descripcion || null,
      categoria_id || null,
      marca_id || null,
      proveedor_id || null,
      precio_compra || 0,
      precio_venta || 0,
      stock,
      stock_minimo || 5,
      estado || 'activo',
      costo_promedio
    ]);

    return { id, ...data, stock, costo_promedio };
  },

  async actualizar(id, data) {
    const {
      codigo,
      nombre,
      descripcion,
      categoria_id,
      marca_id,
      proveedor_id,
      precio_compra,
      precio_venta,
      stock_minimo,
      estado
    } = data;

    // Nota: No actualizamos stock ni costo_promedio directamente aquí
    await pool.query(`
      UPDATE productos SET
        codigo = ?,
        nombre = ?,
        descripcion = ?,
        categoria_id = ?,
        marca_id = ?,
        proveedor_id = ?,
        precio_compra = ?,
        precio_venta = ?,
        stock_minimo = ?,
        estado = ?
      WHERE id = ?
    `, [
      codigo,
      nombre,
      descripcion || null,
      categoria_id || null,
      marca_id || null,
      proveedor_id || null,
      precio_compra || 0,
      precio_venta || 0,
      stock_minimo || 5,
      estado,
      id
    ]);

    return { id, ...data };
  },

  async eliminar(id) {
    const [result] = await pool.query('DELETE FROM productos WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async buscar(q) {
    const [rows] = await pool.query(`
      SELECT * FROM productos
      WHERE codigo LIKE ? OR nombre LIKE ?
      ORDER BY nombre ASC
    `, [`%${q}%`, `%${q}%`]);
    return rows;
  },

  async countDetalleMovimientos(id) {
    const [[row]] = await pool.query(`
      SELECT COUNT(*) AS count
      FROM detalle_movimiento
      WHERE producto_id = ?
    `, [id]);
    return row.count || 0;
  }
};
