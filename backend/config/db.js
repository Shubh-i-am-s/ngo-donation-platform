import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: process.env.DB_HOST === "127.0.0.1" || process.env.DB_HOST === "localhost" ? false : { rejectUnauthorized: true },
});

export const connectDB = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("MySQL Database connected successfully");
    connection.release();
  } catch (error) {
    console.error("MySQL connection failed: ", error.message);
    process.exit(1);
  }
};

export default pool;
