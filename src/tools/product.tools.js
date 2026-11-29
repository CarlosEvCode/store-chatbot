import pool from "../db/connection.js"

/** Busca productos por categoría, marca, modelo o descripción, y permite filtrar por precio. */
export async function buscarProductos({ consulta = "", precioMinimo, precioMaximo } = {}) {
    const condiciones = []
    const parametros = []

    if (consulta.trim()) {
        const termino = `%${consulta.trim()}%`
        condiciones.push("(categoria LIKE ? OR marca LIKE ? OR modelo LIKE ? OR descripcion LIKE ?)")
        parametros.push(termino, termino, termino, termino)
    }

    if (precioMinimo !== undefined) {
        condiciones.push("precio >= ?")
        parametros.push(precioMinimo)
    }

    if (precioMaximo !== undefined) {
        condiciones.push("precio <= ?")
        parametros.push(precioMaximo)
    }

    const filtro = condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : ""
    const [productos] = await pool.execute(
        `SELECT id, categoria, marca, modelo, descripcion, garantia, stock,
                metodopago, precio, disponible
         FROM productos ${filtro}
         ORDER BY categoria, marca, modelo
         LIMIT 20`,
        parametros
    )

    return productos
}

/** Devuelve la ficha técnica de un producto y registra su consulta. */
export async function obtenerEspecificaciones(idProducto) {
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
