import pool from './db.js';
(async () => {
  try {
    const [rows] = await pool.query('SHOW CREATE TABLE marcas');
    console.log(rows[0]['Create Table']);
  } catch (e) {
    console.error('Error', e);
  } finally {
    process.exit();
  }
})();
