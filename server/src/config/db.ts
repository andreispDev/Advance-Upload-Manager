import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "storage",
  waitForConnections: true,
  connectionLimit: 10,
});

export default db;