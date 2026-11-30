const formulario = document.querySelector("#formulario-chat")
const campoMensaje = document.querySelector("#mensaje")
const botonEnviar = document.querySelector("#boton-enviar")
const contenedorMensajes = document.querySelector("#mensajes")
const bienvenida = document.querySelector("#bienvenida")
const estadoConexion = document.querySelector("#estado-conexion")

// El historial vive en esta página y se envía con cada mensaje para conservar el contexto.
let historial = []
let productoActual = null

function agregarMensaje(rol, texto) {
    const fila = document.createElement("div")
    fila.className = `mensaje ${rol}`

    if (rol === "asistente") {
        const avatar = document.createElement("span")
        avatar.className = "avatar-asistente"
        avatar.textContent = "S"
        avatar.setAttribute("aria-hidden", "true")
        fila.append(avatar)
    }

    const burbuja = document.createElement("div")
    burbuja.className = "burbuja"
    burbuja.textContent = texto
    fila.append(burbuja)
    contenedorMensajes.append(fila)
    fila.scrollIntoView({ behavior: "smooth", block: "nearest" })

    return burbuja
}

async function verificarServidor() {
    try {
        const respuesta = await fetch("/api/health")
        if (!respuesta.ok) throw new Error("Servidor no disponible")

        estadoConexion.classList.add("conectado")
        estadoConexion.textContent = "En línea"
        const punto = document.createElement("span")
        punto.className = "punto"
        punto.setAttribute("aria-hidden", "true")
        estadoConexion.prepend(punto)
    } catch {
        estadoConexion.classList.add("error")
        estadoConexion.textContent = "Sin conexión"
        const punto = document.createElement("span")
        punto.className = "punto"
        punto.setAttribute("aria-hidden", "true")
        estadoConexion.prepend(punto)
    }
}

async function enviarMensaje(texto) {
    const mensaje = texto.trim()
    if (!mensaje || botonEnviar.disabled) return

    bienvenida.hidden = true
    agregarMensaje("usuario", mensaje)
    campoMensaje.value = ""
    campoMensaje.style.height = "auto"
    botonEnviar.disabled = true

    const burbuja = agregarMensaje("asistente", "Pensando…")

    try {
        const respuesta = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mensaje, historial, productoActual })
        })
        const tipoRespuesta = respuesta.headers.get("content-type") || ""
        const datos = tipoRespuesta.includes("application/json")
            ? await respuesta.json()
            : { error: "El servidor devolvió una respuesta inesperada. Intenta nuevamente." }

        if (!respuesta.ok) throw new Error(datos.error || "No se pudo enviar el mensaje.")

        burbuja.textContent = datos.respuesta
        historial = datos.historial || historial
        productoActual = datos.productoActual ?? productoActual
    } catch (error) {
        burbuja.textContent = error.message
    } finally {
        botonEnviar.disabled = false
        campoMensaje.focus()
    }
}

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault()
    enviarMensaje(campoMensaje.value)
})

campoMensaje.addEventListener("input", () => {
    campoMensaje.style.height = "auto"
    campoMensaje.style.height = `${Math.min(campoMensaje.scrollHeight, 144)}px`
})

campoMensaje.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" && !evento.shiftKey) {
        evento.preventDefault()
        formulario.requestSubmit()
    }
})

document.querySelectorAll("[data-mensaje]").forEach((boton) => {
    boton.addEventListener("click", () => enviarMensaje(boton.dataset.mensaje))
})

verificarServidor()
