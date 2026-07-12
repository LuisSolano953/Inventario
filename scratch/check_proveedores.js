(async () => {
  const pool = (await import('../backend/db.js')).default;
  const [rows] = await pool.query('SHOW CREATE TABLE proveedores');
  console.log(JSON.stringify(rows, null, 2));
})();
