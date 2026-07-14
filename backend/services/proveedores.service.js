import pool from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';

export const ProveedoresService = {
  async listar() {
    const [rows] = await pool.query('SELECT * FROM proveedores ORDER BY nombre ASC');
    return rows;
  },

  async obtener(id) {
    const [[proveedor]] = await pool.query('SELECT * FROM proveedores WHERE id = ?', [id]);
    return proveedor;
  },

  async crear(data) {
    const id = uuidv4();
    const { nombre, contacto, telefono, email, direccion } = data;
    await pool.query(`
      INSERT INTO proveedores (id, nombre, contacto, telefono, email, direccion)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      id,
      nombre,
      contacto || null,
      telefono || null,
      email || null,
      direccion || null
    ]);
    return { id, nombre, contacto, telefono, email, direccion };
  },

  async actualizar(id, data) {
    const { nombre, contacto, telefono, email, direccion } = data;
    await pool.query(`
      UPDATE proveedores SET
        nombre = ?,
        contacto = ?,
        telefono = ?,
        email = ?,
        direccion = ?
      WHERE id = ?
    `, [
      nombre,
      contacto || null,
      telefono || null,
      email || null,
      direccion || null,
      id
    ]);
    return { id, nombre, contacto, telefono, email, direccion };
  },

  async eliminar(id) {
    // Check if there are products associated with this provider
    const [[countRow]] = await pool.query('SELECT COUNT(*) AS total FROM productos WHERE proveedor_id = ?', [id]);
    if (countRow.total > 0) {
      throw new Error('No puede eliminar este proveedor porque tiene productos asociados.');
    }
    const [result] = await pool.query('DELETE FROM proveedores WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};
