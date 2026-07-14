import pool from './db.js';

async function migrate() {
  try {
    console.log('Running migration...');
    // 1. Alter table movimientos.tipo to VARCHAR(50) to accept 'entrada', 'salida', etc.
    await pool.query('ALTER TABLE movimientos MODIFY COLUMN tipo VARCHAR(50) NULL');
    console.log('Successfully altered movimientos.tipo to VARCHAR(50)');

    // 2. Ensure productos table has all required fields with correct types
    const columnsToEnsure = [
      { name: 'costo_promedio', type: 'DECIMAL(12,2) DEFAULT 0.00' },
      { name: 'ultima_compra', type: 'DECIMAL(12,2) DEFAULT 0.00' },
      { name: 'ultima_venta', type: 'DECIMAL(12,2) DEFAULT 0.00' },
      { name: 'stock', type: 'INT DEFAULT 0' },
      { name: 'stock_minimo', type: 'INT DEFAULT 5' },
      { name: 'estado', type: "ENUM('activo', 'inactivo') DEFAULT 'activo'" }
    ];

    const [columns] = await pool.query('DESCRIBE productos');
    const existingColumns = columns.map(c => c.Field);

    for (const col of columnsToEnsure) {
      if (!existingColumns.includes(col.name)) {
        console.log(`Adding column ${col.name} to productos table...`);
        await pool.query(`ALTER TABLE productos ADD COLUMN ${col.name} ${col.type}`);
      } else {
        console.log(`Column ${col.name} already exists in productos table.`);
      }
    }

    console.log('Migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await pool.end();
  }
}

migrate();
