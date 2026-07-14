import pool from './db/index.js';

async function run() {
  try {
    console.log('Altering ventas table...');
    await pool.query('ALTER TABLE ventas ADD COLUMN cliente VARCHAR(150) NULL');
    console.log('Successfully added cliente column to ventas table.');
  } catch (err) {
    console.log('Ventas table alter might have already been done:', err.message);
  } finally {
    await pool.end();
  }
}

run();
