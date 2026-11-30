import "dotenv/config"
import express from "express"
import path from "node:path"
import { fileURLToPath } from "node:url"
import chatRouter from "./routes/chat.routes.js"
import { verificarConexion } from "./db/connection.js"

const app = express()
const PORT = Number(process.env.PORT || 3000)
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const publicDirectory = path.join(__dirname, "..", "public")

app.use(express.json({ limit: "100kb" }))
app.use(express.static(publicDirectory))

app.get("/api/health", async (_request, response) => {
    try {
        const base = await verificarConexion()
        response.json({ estado: "ok", base })
    } catch (error) {
        console.error("Error de conexión con MySQL:", error.message)
        response.status(503).json({ estado: "error", mensaje: "No hay conexión con la base de datos." })
    }
})

app.use("/api/chat", chatRouter)

app.listen(PORT, () => {
    console.log(`Servidor disponible en http://localhost:${PORT}`)
})
