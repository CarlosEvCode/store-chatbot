import pool from "../db/connection.js"

/** Busca productos por categoría, marca, modelo o descripción, y permite filtrar por precio. */
export async function buscarProductos({ consulta = "", precioMinimo, precioMaximo, soloDisponibles = false, ordenarPorPrecio = null } = {}) {
    const condiciones = []
    const parametros = []

    const terminos = consulta.trim().split(/\s+/).filter(Boolean)
    for (const palabra of terminos) {
        const termino = `%${palabra}%`
        condiciones.push("(categoria LIKE ? OR marca LIKE ? OR modelo LIKE ? OR descripcion LIKE ?)")
        parametros.push(termino, termino, termino, termino)
    }

    if (precioMinimo !== undefined && precioMinimo !== null) {
        condiciones.push("precio >= ?")
        parametros.push(precioMinimo)
    }

    if (precioMaximo !== undefined && precioMaximo !== null) {
        condiciones.push("precio <= ?")
        parametros.push(precioMaximo)
    }

    if (soloDisponibles) {
        condiciones.push("disponible = TRUE AND stock > 0")
    }

    const filtro = condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : ""
    const orden = ordenarPorPrecio === "asc" || ordenarPorPrecio === "desc"
        ? `precio ${ordenarPorPrecio.toUpperCase()}, categoria, marca, modelo`
        : "categoria, marca, modelo"
    const [productos] = await pool.execute(
        `SELECT id, categoria, marca, modelo, descripcion, garantia, stock,
                metodopago, precio, disponible
         FROM productos ${filtro}
         ORDER BY ${orden}
         LIMIT 20`,
        parametros
    )

    return productos
}

/** Devuelve la ficha técnica de un producto y registra su consulta. */
export async function obtenerEspecificaciones({ idProducto }) {
    const [productos] = await pool.execute(
        "SELECT id, marca, modelo FROM productos WHERE id = ?",
        [idProducto]
    )

    if (productos.length === 0) {
        return null
    }

    const [especificaciones] = await pool.execute(
        "SELECT especificacion, valor FROM especificaciones WHERE idproducto = ? ORDER BY especificacion",
        [idProducto]
    )

    await pool.execute(
        "INSERT INTO consultados (idproducto, fechahora) VALUES (?, NOW())",
        [idProducto]
    )

    return {
        producto: productos[0],
        especificaciones
    }
}
