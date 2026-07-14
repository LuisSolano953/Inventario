import pool from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';

export const CategoriasService = {
  async listar() {
    const [rows] = await pool.query('SELECT * FROM categoria ORDER BY nombre ASC');
    return rows;
  },

  async obtener(id) {
    const [[categoria]] = await pool.query('SELECT * FROM categoria WHERE id = ?', [id]);
    return categoria;
  },

  async crear(data) {
    const id = uuidv4();
    const { nombre, descripcion } = data;
    await pool.query('INSERT INTO categoria (id, nombre, descripcion) VALUES (?, ?, ?)', [
      id,
      nombre,
      descripcion || null
    ]);
    return { id, nombre, descripcion };
  },

  async actualizar(id, data) {
    const { nombre, descripcion } = data;
    await pool.query('UPDATE categoria SET nombre = ?, descripcion = ? WHERE id = ?', [
      nombre,
      descripcion || null,
      id
    ]);
    return { id, nombre, descripcion };
  },

  async eliminar(id) {
    // Check if there are products associated with this category
    const [[countRow]] = await pool.query('SELECT COUNT(*) AS total FROM productos WHERE categoria_id = ?', [id]);
    if (countRow.total > 0) {
      throw new Error('No puede eliminar esta categoría porque tiene productos asociados.');
    }
    const [result] = await pool.query('DELETE FROM categoria WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};
