const respuestasCompra = [
    {
        temas: ["pago", "pagar", "metodo de pago", "visa", "efectivo", "tarjeta"],
        respuesta: "Aceptamos pagos en efectivo o con Visa. El método disponible para cada producto aparece en su información."
    },
    {
        temas: ["comprar", "compra", "pedido", "proceso de compra", "como compro"],
        respuesta: "Para comprar, indícame el producto que te interesa. Te ayudaré a revisar su precio y disponibilidad para que puedas continuar con la compra."
    },
    {
        temas: ["garantia", "garantía"],
        respuesta: "La garantía depende del producto. Dime la marca o el modelo y revisaré el tiempo de garantía registrado."
    },
    {
        temas: ["stock", "disponible", "disponibilidad", "hay unidades"],
        respuesta: null
    },
    {
        temas: ["envio", "envío", "entrega", "despacho"],
        respuesta: "Puedo orientarte sobre los productos y el proceso de compra. Para coordinar el envío, comunícate con el área de ventas de la tienda."
    }
]

function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
}

/** Devuelve una respuesta local para preguntas frecuentes de compra, si aplica. */
export function buscarRespuestaCompra(mensaje) {
    const texto = normalizar(mensaje)

    for (const regla of respuestasCompra) {
        const coincide = regla.temas.some((tema) => texto.includes(normalizar(tema)))
        if (coincide && regla.respuesta) return regla.respuesta
    }

    return null
}
