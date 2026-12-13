import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
    socketPath: "/run/mysqld/school-test.sock",

    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export async function connectDB() {
    try {
        const connection = await pool.getConnection();

        console.log("Database connected successfully!");
        console.log(`Connected to database: ${process.env.DB_NAME}`);

        connection.release();
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

export default pool;
