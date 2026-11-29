import { responderChat } from "./foundry.service.js"
import {
    contieneTerminoProhibido,
    RESPUESTA_TERMINO_PROHIBIDO
} from "../rules/blacklist.js"
import { buscarRespuestaCompra } from "../rules/purchase-responses.js"

const respuestaFueraDeAlcance =
    "Con gusto te ayudo con los productos electrónicos de la tienda y el proceso de compra. Sobre otros temas no tengo información."

const temasDeLaTienda = [
    "producto", "productos", "electronico", "electronica", "computadora", "laptop",
    "mouse", "teclado", "monitor", "pantalla", "telefono", "celular", "precio",
    "marca", "modelo", "categoria", "especificacion", "garantia", "stock", "disponible",
    "comprar", "compra", "pago", "pagar", "visa", "efectivo", "envio", "entrega",
    "tienda", "catalogo", "ssd", "ram", "procesador", "memoria", "grafica"
]

function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
}

function esConsultaDeLaTienda(mensaje) {
    const texto = normalizar(mensaje)
    return temasDeLaTienda.some((tema) => texto.includes(normalizar(tema)))
}

/** Aplica los filtros del negocio y, si corresponde, solicita una respuesta al modelo. */
export async function procesarMensaje(mensaje, historial = []) {
    const texto = mensaje.trim()

    if (contieneTerminoProhibido(texto)) {
        return { respuesta: RESPUESTA_TERMINO_PROHIBIDO, historial }
    }

    if (!esConsultaDeLaTienda(texto)) {
        return { respuesta: respuestaFueraDeAlcance, historial }
    }

    const respuestaCompra = buscarRespuestaCompra(texto)
    if (respuestaCompra) {
        return { respuesta: respuestaCompra, historial }
    }

    return responderChat(texto, historial)
}
