const mysql = require('mysql2/promise');

async function run() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'authentication_db'
  });

  try {
    const [rows] = await connection.query('SHOW TABLES');
    console.log('--- TABLES IN FRONTEND DB ---');
    console.log(rows);
  } catch (err) {
    console.error(err);
  } finally {
    await connection.end();
  }
}

run();
