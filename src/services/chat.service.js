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
    "tienda", "catalogo", "ssd", "ram", "procesador", "memoria", "grafica", "barato", "cuesta"
]

function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/\bpoduct(os?)\b/g, "producto$1")
        .replace(/\bprodutos\b/g, "productos")
}

function esConsultaDeLaTienda(mensaje) {
    const texto = normalizar(mensaje)
    return temasDeLaTienda.some((tema) => texto.includes(normalizar(tema))) || /\bprod\w*\b/.test(texto)
}

/** Aplica las reglas locales; las consultas del catálogo se resuelven con Foundry y sus herramientas SQL. */
export async function procesarMensaje(mensaje, historial = [], productoActual = null) {
    const texto = mensaje.trim()

    if (contieneTerminoProhibido(texto)) {
        return { respuesta: RESPUESTA_TERMINO_PROHIBIDO, historial, productoActual }
    }

    const esSeguimiento = historial.length > 0 && /\b(cuales|cuantos|cuantas|ese|esa|esos|esas|el|la|si|detalles|especificaciones)\b/i
        .test(normalizar(texto))

    if (!esConsultaDeLaTienda(texto) && !esSeguimiento) {
        return { respuesta: respuestaFueraDeAlcance, historial, productoActual }
    }

    const respuestaCompra = buscarRespuestaCompra(texto)
    if (respuestaCompra) {
        return { respuesta: respuestaCompra, historial, productoActual }
    }

    return responderChat(texto, historial, productoActual)
}
