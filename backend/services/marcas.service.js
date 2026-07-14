import pool from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';

export const MarcasService = {
  async listar() {
    const [rows] = await pool.query('SELECT * FROM marcas ORDER BY nombre ASC');
    return rows;
  },

  async obtener(id) {
    const [[marca]] = await pool.query('SELECT * FROM marcas WHERE id = ?', [id]);
    return marca;
  },

  async crear(data) {
    const id = uuidv4();
    const { nombre, descripcion } = data;
    await pool.query('INSERT INTO marcas (id, nombre, descripcion) VALUES (?, ?, ?)', [
      id,
      nombre,
      descripcion || null
    ]);
    return { id, nombre, descripcion };
  },

  async actualizar(id, data) {
    const { nombre, descripcion } = data;
    await pool.query('UPDATE marcas SET nombre = ?, descripcion = ? WHERE id = ?', [
      nombre,
      descripcion || null,
      id
    ]);
    return { id, nombre, descripcion };
  },

  async eliminar(id) {
    // Check if there are products associated with this brand
    const [[countRow]] = await pool.query('SELECT COUNT(*) AS total FROM productos WHERE marca_id = ?', [id]);
    if (countRow.total > 0) {
      throw new Error('No puede eliminar esta marca porque tiene productos asociados.');
    }
    const [result] = await pool.query('DELETE FROM marcas WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};
