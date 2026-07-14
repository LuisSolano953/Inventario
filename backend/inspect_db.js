import pool from './db.js';

async function inspect() {
  try {
    const [tables] = await pool.query('SHOW TABLES');
    const tableNames = tables.map(r => Object.values(r)[0]);
    console.log('Tables:', tableNames);
    for (const name of tableNames) {
      const [columns] = await pool.query(`DESCRIBE \`${name}\``);
      console.log(`\nTable: ${name}`);
      columns.forEach(col => {
        console.log(` - ${col.Field}: ${col.Type} (Null: ${col.Null}, Key: ${col.Key}, Default: ${col.Default})`);
      });
    }
  } catch (error) {
    console.error('Inspection failed:', error);
  } finally {
    await pool.end();
  }
}

inspect();
