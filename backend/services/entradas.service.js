import pool from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';

export const EntradasService = {

  async listar() {
    const [rows] = await pool.query(`
      SELECT 
        m.id,
        m.numero,
        m.fecha,
        m.observacion,
        p.nombre AS proveedor,
        m.total,
        (
          SELECT COUNT(*) 
          FROM detalle_movimiento 
          WHERE movimiento_id = m.id
        ) AS cantidad_productos
      FROM movimientos m
      LEFT JOIN proveedores p 
        ON p.id = m.proveedor_id
      WHERE m.tipo = 'entrada'
      ORDER BY m.fecha DESC, m.created_at DESC
    `);

    return rows;
  },


  async obtener(id) {

    const [[entrada]] = await pool.query(`
      SELECT 
        m.id,
        m.numero,
        m.fecha,
        m.observacion,
        m.proveedor_id,
        p.nombre AS proveedor,
        m.total
      FROM movimientos m
      LEFT JOIN proveedores p 
        ON p.id = m.proveedor_id
      WHERE m.id = ?
      AND m.tipo = 'entrada'
    `, [id]);

    return entrada;
  },


  async obtenerDetalles(id) {

    const [rows] = await pool.query(`
      SELECT 
        d.id,
        d.producto_id,
        p.codigo,
        p.nombre,
        d.cantidad,
        d.precio_unitario AS precio_compra,
        d.subtotal
      FROM detalle_movimiento d
      INNER JOIN productos p
        ON p.id = d.producto_id
      WHERE d.movimiento_id = ?
    `,[id]);

    return rows;
  },


async crear(data) {

  const {
    proveedor_id,
    fecha,
    observacion,
    productos
  } = data;


  if (!proveedor_id) {
    throw new Error("Debe seleccionar un proveedor.");
  }


  if (!productos || productos.length === 0) {
    throw new Error("Debe agregar al menos un producto.");
  }


  const conn = await pool.getConnection();


  try {

    await conn.beginTransaction();


    const movimientoId = uuidv4();
    const numero = "E-" + Date.now();


    let totalGeneral = 0;


    // Calcular total
    for (const item of productos) {

      const cantidad = Number(item.cantidad);
      const precio = Number(item.precio_compra);


      if (cantidad <= 0) {
        throw new Error("Cantidad inválida");
      }


      if (precio < 0) {
        throw new Error("Precio inválido");
      }


      totalGeneral += cantidad * precio;

    }



    // CREAR MOVIMIENTO
    // IMPORTANTE:
    // proveedor_id NO EXISTE EN movimientos
    await conn.query(
      `
      INSERT INTO movimientos
      (
        id,
        numero,
        tipo,
        fecha,
        observacion,
        total
      )
      VALUES
      (
        ?,
        ?,
        'entrada',
        ?,
        ?,
        ?
      )
      `,
      [
        movimientoId,
        numero,
        fecha || new Date(),
        observacion || null,
        totalGeneral
      ]
    );



    // GUARDAR DETALLES + ACTUALIZAR INVENTARIO

    for (const item of productos) {


      const cantidad = Number(item.cantidad);
      const precio = Number(item.precio_compra);
      const subtotal = cantidad * precio;



      const detalleId = uuidv4();



      const [[producto]] = await conn.query(
        `
        SELECT 
          stock,
          costo_promedio
        FROM productos
        WHERE id = ?
        `,
        [
          item.producto_id
        ]
      );


      if (!producto) {
        throw new Error(
          `Producto no encontrado ${item.producto_id}`
        );
      }



      const stockActual = Number(producto.stock || 0);
      const costoActual = Number(producto.costo_promedio || 0);



      const nuevoStock = stockActual + cantidad;



      const nuevoCosto =
        (
          (stockActual * costoActual) +
          (cantidad * precio)
        )
        /
        nuevoStock;



      // INSERTAR DETALLE

      await conn.query(
        `
        INSERT INTO detalle_movimiento
        (
          id,
          movimiento_id,
          producto_id,
          cantidad,
          precio_unitario,
          subtotal
        )
        VALUES
        (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?
        )
        `,
        [
          detalleId,
          movimientoId,
          item.producto_id,
          cantidad,
          precio,
          subtotal
        ]
      );



      // ACTUALIZAR PRODUCTO

      await conn.query(
        `
        UPDATE productos
        SET
          stock = ?,
          costo_promedio = ?,
          ultima_compra = ?,
          precio_compra = ?
        WHERE id = ?
        `,
        [
          nuevoStock,
          nuevoCosto,
          precio,
          precio,
          item.producto_id
        ]
      );


    }



    await conn.commit();


    return {
      id: movimientoId,
      numero,
      total: totalGeneral
    };


  } catch(error) {

    await conn.rollback();

    console.error(
      "ERROR CREANDO ENTRADA:",
      error
    );

    throw error;


  } finally {

    conn.release();

  }

},



  async eliminar(id){

    const conn = await pool.getConnection();


    try{


      await conn.beginTransaction();



      const [detalles] = await conn.query(`
        SELECT 
          producto_id,
          cantidad
        FROM detalle_movimiento
        WHERE movimiento_id = ?
      `,
      [
        id
      ]);




      for(const item of detalles){


        await conn.query(`
          UPDATE productos
          SET stock = stock - ?
          WHERE id = ?
        `,
        [
          item.cantidad,
          item.producto_id
        ]);

      }




      await conn.query(
        `
        DELETE FROM detalle_movimiento
        WHERE movimiento_id = ?
        `,
        [
          id
        ]
      );



      await conn.query(
        `
        DELETE FROM movimientos
        WHERE id = ?
        `,
        [
          id
        ]
      );



      await conn.commit();


      return true;



    }catch(error){


      await conn.rollback();

      throw error;


    }finally{


      conn.release();


    }

  }


};