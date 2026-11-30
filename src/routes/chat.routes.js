import { Router } from "express"
import { procesarMensaje } from "../services/chat.service.js"

const chatRouter = Router()

chatRouter.post("/", async (request, response) => {
    const { mensaje, historial = [], productoActual = null } = request.body

    if (typeof mensaje !== "string" || !mensaje.trim()) {
        response.status(400).json({ error: "Escribe un mensaje para continuar." })
        return
    }

    if (!Array.isArray(historial)) {
        response.status(400).json({ error: "El historial de conversación no es válido." })
        return
    }

    try {
        const resultado = await procesarMensaje(mensaje, historial, productoActual)
        response.json(resultado)
    } catch (error) {
        console.error("Error al procesar el mensaje:", error.message)
        response.status(500).json({ error: "No se pudo procesar el mensaje. Intenta nuevamente." })
    }
})

export default chatRouter
