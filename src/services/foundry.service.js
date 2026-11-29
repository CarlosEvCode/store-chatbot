import "dotenv/config"
import OpenAI from "openai"
import { buscarProductos, obtenerEspecificaciones } from "../tools/product.tools.js"

const variablesRequeridas = [
    "OPENAI_ENDPOINT",
    "OPENAI_API_KEY",
    "OPENAI_DEPLOYMENT_NAME"
]
const faltantes = variablesRequeridas.filter((nombre) => !process.env[nombre])

if (faltantes.length > 0) {
    throw new Error(`Faltan variables de Azure AI Foundry en .env: ${faltantes.join(", ")}`)
}

const cliente = new OpenAI({
    baseURL: process.env.OPENAI_ENDPOINT,
    apiKey: process.env.OPENAI_API_KEY
})

const instrucciones = `Eres el asistente virtual de StoreFinal, una tienda de artículos electrónicos.
Responde en español, con cortesía, de forma clara y breve.
Para buscar productos utiliza siempre buscarProductos. No inventes productos, precios, stock ni características.
Cuando el cliente quiera conocer los datos técnicos de un producto, identifica su id con buscarProductos y luego utiliza obtenerEspecificaciones.
Muestra los datos del catálogo de forma resumida y ofrece consultar las especificaciones técnicas.
Si una herramienta no encuentra resultados, dilo con amabilidad y sugiere cambiar el término de búsqueda.
Solo atiendes consultas sobre productos electrónicos de la tienda y su proceso de compra. Para cualquier otro tema, explica cortésmente ese límite.`

const herramientas = [
    {
        type: "function",
        name: "buscarProductos",
        description: "Busca productos electrónicos por nombre, categoría, marca, modelo, descripción o rango de precio.",
        parameters: {
            type: "object",
            properties: {
                consulta: {
                    type: "string",
                    description: "Nombre, categoría, marca, modelo o texto relacionado. Usa cadena vacía si solo se filtra por precio."
                },
                precioMinimo: {
                    type: ["number", "null"],
                    description: "Precio mínimo en soles o null si no hay mínimo."
                },
                precioMaximo: {
                    type: ["number", "null"],
                    description: "Precio máximo en soles o null si no hay máximo."
                }
            },
            required: ["consulta", "precioMinimo", "precioMaximo"],
            additionalProperties: false
        },
        strict: true
    },
    {
        type: "function",
        name: "obtenerEspecificaciones",
        description: "Obtiene las especificaciones técnicas de un producto y registra la consulta en la base de datos.",
        parameters: {
            type: "object",
            properties: {
                idProducto: {
                    type: "integer",
                    description: "Identificador del producto encontrado previamente con buscarProductos."
                }
            },
            required: ["idProducto"],
            additionalProperties: false
        },
        strict: true
    }
]

const funciones = {
    buscarProductos,
    obtenerEspecificaciones
}

/** Envía un mensaje al modelo y ejecuta las herramientas de catálogo que solicite. */
export async function responderChat(mensaje, historial = []) {
    let entrada = [
        ...historial,
        { role: "user", content: mensaje }
    ]

    for (let intento = 0; intento < 5; intento++) {
        const respuesta = await cliente.responses.create({
            model: process.env.OPENAI_DEPLOYMENT_NAME,
            instructions,
            input: entrada,
            tools,
            max_output_tokens: 1000,
            reasoning: { effort: "low" }
        })

        const llamadas = respuesta.output.filter((elemento) => elemento.type === "function_call")
        if (llamadas.length === 0) {
            return {
                respuesta: respuesta.output_text,
                historial: [
                    ...entrada,
                    ...respuesta.output.filter((elemento) => elemento.type === "message")
                ]
            }
        }

        const resultados = await Promise.all(llamadas.map(async (llamada) => {
            const argumentos = JSON.parse(llamada.arguments)
            const resultado = await funciones[llamada.name](argumentos)

            return {
                type: "function_call_output",
                call_id: llamada.call_id,
                output: JSON.stringify(resultado)
            }
        }))

        entrada = [...entrada, ...respuesta.output, ...resultados]
    }

    throw new Error("No se pudo completar la consulta después de varias llamadas a herramientas")
}
