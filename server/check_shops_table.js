const db = require('./config/db-connection');

async function checkShopsTable() {
  try {
    const result = await db.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'shops'
      ORDER BY ordinal_position;
    `);
    console.log('Shops table schema:');
    result.rows.forEach(row => {
      console.log(`${row.column_name} - ${row.data_type} - nullable: ${row.is_nullable}`);
    });
  } catch (err) {
    console.error('Error fetching shops table schema:', err);
  } finally {
    process.exit();
  }
}

checkShopsTable();
