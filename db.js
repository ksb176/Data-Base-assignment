// db.js
const mysql = require('mysql2');

const conn = mysql.createConnection({
  host: 'localhost',
  user: 'root',             
  password: 'root',   
  database: 'my_board_db'   
});

module.exports = conn;