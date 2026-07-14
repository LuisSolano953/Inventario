import pool from "../db/index.js";

export const DashboardService = {
  async obtenerEstadisticas() {
    // 1. Total productos
    const [[productosRow]] = await pool.query(
      "SELECT COUNT(*) AS total FROM productos",
    );
    const totalProductos = productosRow.total || 0;
    const [[categoriasRow]] = await pool.query(
      "SELECT COUNT(*) AS total FROM categoria"
    );

    const totalCategorias = categoriasRow.total || 0;
    const [[marcasRow]] = await pool.query(
  "SELECT COUNT(*) AS total FROM marcas"
);

const totalMarcas = marcasRow.total || 0;

const [[proveedoresRow]] = await pool.query(
  "SELECT COUNT(*) AS total FROM proveedores"
);

const [[stockRow]] = await pool.query(
  `
  SELECT 
  IFNULL(SUM(stock),0) AS totalStock
  FROM productos
  `
);

const totalStock = stockRow.totalStock || 0;

const totalProveedores = proveedoresRow.total || 0;

    // 2. Total compras (count and total amount)
    const [[comprasRow]] = await pool.query(
      "SELECT COUNT(*) AS count, IFNULL(SUM(total), 0) AS amount FROM movimientos WHERE tipo = 'entrada'",
    );
    const totalComprasCount = comprasRow.count || 0;
    const totalComprasAmount = comprasRow.amount || 0;

    // 3. Total ventas (count and total amount)
    const [[ventasRow]] = await pool.query(
      "SELECT COUNT(*) AS count, IFNULL(SUM(total), 0) AS amount FROM ventas",
    );
    const totalVentasCount = ventasRow.count || 0;
    const totalVentasAmount = ventasRow.amount || 0;

    // 4. Valor total del inventario calculado con el costo promedio (SUM(stock * costo_promedio))
    const [[inventarioRow]] = await pool.query(
      "SELECT IFNULL(SUM(stock * costo_promedio), 0) AS valor FROM productos",
    );
    const valorInventario = inventarioRow.valor || 0;

    // 5. Productos con bajo stock (stock <= stock_minimo)
    const [productosBajoStock] = await pool.query(`
      SELECT id, codigo, nombre, stock, stock_minimo 
      FROM productos 
      WHERE stock <= stock_minimo AND estado = 'activo'
      ORDER BY stock ASC 
      LIMIT 10
    `);

    // 6. Productos más vendidos
    const [productosMasVendidos] = await pool.query(`
      SELECT p.id, p.codigo, p.nombre, SUM(d.cantidad) AS cantidad_vendida, SUM(d.subtotal) AS total_recaudado
      FROM detalle_ventas d
      INNER JOIN productos p ON p.id = d.producto_id
      GROUP BY p.id, p.codigo, p.nombre
      ORDER BY cantidad_vendida DESC
      LIMIT 5
    `);

    // 7. Últimas compras
    const [ultimasCompras] = await pool.query(`
      SELECT m.id, m.numero, m.fecha, m.total, p.nombre AS proveedor
      FROM movimientos m
      LEFT JOIN proveedores p ON p.id = m.proveedor_id
      WHERE m.tipo = 'entrada'
      ORDER BY m.fecha DESC
      LIMIT 5
    `);

    // 8. Últimas ventas
    const[ultimasVentas] = await pool.query(`
  SELECT 
    v.id, 
    v.numero, 
    v.fecha, 
    v.total, 
    v.cliente, 
    v.metodo_pago
  FROM ventas v
  ORDER BY v.fecha DESC
  LIMIT 5
`);

    // 9. Compras por mes (últimos 12 meses)
    const [comprasPorMes] = await pool.query(`
      SELECT DATE_FORMAT(fecha, '%Y-%m') AS mes, SUM(total) AS total
      FROM movimientos
      WHERE tipo = 'entrada' AND fecha >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY mes
      ORDER BY mes ASC
    `);

    // 10. Ventas por mes (últimos 12 meses)
    const [ventasPorMes] = await pool.query(`
      SELECT DATE_FORMAT(fecha, '%Y-%m') AS mes, SUM(total) AS total
      FROM ventas
      WHERE fecha >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY mes
      ORDER BY mes ASC
    `);

    return {

  stats: {

 productos: totalProductos,

 activos: totalProductos,

 inactivos:0,

 categorias: totalCategorias,

 marcas: totalMarcas,

 proveedores: totalProveedores,

 totalStock,

 valorInventario

},

  recent: ultimasCompras,

  lowStock: productosBajoStock,

  productosMasVendidos,
  ultimasVentas,
  comprasPorMes,
  ventasPorMes

};
  },
};
