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
Para cualquier consulta de catálogo, precio, disponibilidad o especificaciones usa siempre las funciones disponibles. Nunca inventes productos, precios, stock ni características.
Interpreta literalmente el resultado JSON de cada función: si contiene una lista no vacía de productos, informa los productos incluidos; no digas que no hay resultados.
Si preguntan qué productos hay disponibles, llama buscarProductos sin texto de búsqueda y con soloDisponibles=true.
Para consultas como "menos de 300 soles", usa precioMaximo=300. Para un presupuesto aproximado, busca en un rango razonable o pregunta si no está claro.
Para encontrar el producto más barato, usa buscarProductos con ordenarPorPrecio="asc" y soloDisponibles=true.
Resume únicamente los datos devueltos por las funciones y ofrece mostrar las especificaciones.
Los datos generales del producto (precio, stock, garantía y descripción) son distintos de sus especificaciones técnicas. Si ya mostraste especificaciones o detalles técnicos, no vuelvas a ofrecer mostrarlos.
Cuando el cliente pida especificaciones, características o detalles técnicos, usa obtenerEspecificaciones con el id encontrado. Usa el contexto previo para referencias como "ese", "el Dell" o "sus datos".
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
                },
                soloDisponibles: {
                    type: "boolean",
                    description: "Usar true cuando el cliente pregunte por productos disponibles o en stock."
                },
                ordenarPorPrecio: {
                    type: ["string", "null"],
                    enum: ["asc", "desc", null],
                    description: "asc para ordenar del más barato al más caro, desc para lo contrario o null para el orden normal."
                }
            },
            required: ["consulta", "precioMinimo", "precioMaximo", "soloDisponibles", "ordenarPorPrecio"],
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
export async function responderChat(mensaje, historial = [], productoActual = null) {
    const historialPrevio = historial
        .filter((elemento) => elemento.role === "user" || elemento.role === "assistant")
        .slice(-10)
    let entrada = [
        ...historialPrevio,
        { role: "user", content: mensaje }
    ]

    for (let intento = 0; intento < 5; intento++) {
        const respuesta = await cliente.responses.create({
            model: process.env.OPENAI_DEPLOYMENT_NAME,
            instructions: productoActual
                ? `${instrucciones}\nProducto seleccionado anteriormente: ${productoActual.marca} ${productoActual.modelo} (id ${productoActual.id}). Usa este contexto para referencias al producto.`
                : instrucciones,
            input: entrada,
            tools: herramientas,
            max_output_tokens: 1000,
            reasoning: { effort: "low" }
        })

        const llamadas = respuesta.output.filter((elemento) => elemento.type === "function_call")
        if (llamadas.length === 0) {
            return {
                respuesta: respuesta.output_text,
                historial: [
                    ...historialPrevio,
                    { role: "user", content: mensaje },
                    { role: "assistant", content: respuesta.output_text }
                ].slice(-10),
                productoActual
            }
        }

        const resultados = await Promise.all(llamadas.map(async (llamada) => {
            const argumentos = JSON.parse(llamada.arguments)
            const resultado = await funciones[llamada.name](argumentos)

            console.log(`[Foundry] ${llamada.name}(${JSON.stringify(argumentos)})`)
            console.log(`[Catálogo] ${JSON.stringify(resultado)}`)

            if (llamada.name === "obtenerEspecificaciones" && resultado) {
                productoActual = { ...resultado.producto, id: argumentos.idProducto }
            } else if (llamada.name === "buscarProductos" && resultado.length === 1) {
                productoActual = resultado[0]
            }

            return {
                type: "function_call_output",
                call_id: llamada.call_id,
                output: JSON.stringify(resultado)
            }
        }))

        // Conserva la pregunta original, las llamadas de herramienta y sus resultados.
        entrada = [...entrada, ...respuesta.output, ...resultados]
    }

    throw new Error("No se pudo completar la consulta después de varias llamadas a herramientas")
}
