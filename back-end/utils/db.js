const mysql = require('mysql2');

// we create a pool of connections to the database
const pool = mysql.createPool({
    host: '127.0.0.1', // IP of MySQL database
    user: 'root',
    password: 'lycee205',
    database: 'ev_charging_db',
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool.promise(); // we export the pool