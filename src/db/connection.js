import "dotenv/config"
import mysql from "mysql2/promise"

const pool = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || "STOREFINAL",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
})

export async function verificarConexion() {
    const [filas] = await pool.query("SELECT DATABASE() AS base")
    return filas[0].base
}

export default pool
