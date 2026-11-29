const TERMINOS_PROHIBIDOS = ["muerte", "armas", "alcohol"]

/** Indica si el mensaje contiene alguno de los términos de la lista negra. */
export function contieneTerminoProhibido(mensaje) {
    const texto = mensaje
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()

    return TERMINOS_PROHIBIDOS.some((termino) => {
        const palabra = termino.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        return new RegExp(`\\b${palabra}\\b`, "i").test(texto)
    })
}

export const RESPUESTA_TERMINO_PROHIBIDO =
    "Lo siento, no puedo atender mensajes que incluyan términos inadecuados. Puedo ayudarte con los productos y servicios de nuestra tienda."
