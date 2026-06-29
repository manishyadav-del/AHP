const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'authentication_db'
  });

  const [tables] = await connection.query('SHOW TABLES');
  console.log('--- TABLES ---', tables);

  try {
    const [columns] = await connection.query('DESCRIBE contact');
    console.log('--- COLUMNS contact ---', columns);
  } catch (e) {
    console.error('Error describing contact:', e.message);
  }

  try {
    const [columns] = await connection.query('DESCRIBE contacts');
    console.log('--- COLUMNS contacts ---', columns);
  } catch (e) {
    console.error('Error describing contacts:', e.message);
  }

  await connection.end();
}

main();
