import { v4 as uuidv4 } from 'uuid';
import express from "express";
import { v4 as uuid } from "uuid";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";



dotenv.config();
const app = express();
const port = process.env.PORT || 4000;
app.use(cors());
app.use(express.json());
// Log parsed JSON request bodies for debugging
app.use((req, res, next) => {
  if (req.body && Object.keys(req.body).length) {
    console.log('🔎 Parsed request body:', req.body);
  }
  next();
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});
app.get("/api/dashboard", async (req, res) => {
    try {
        const [productos] = await pool.query(
            "SELECT id, estado FROM productos"
        );
        const [categoria] = await pool.query(
            "SELECT COUNT(*) total FROM categoria"
        );
        const [marcas] = await pool.query(
            "SELECT COUNT(*) total FROM marcas"
        );
        const [proveedores] = await pool.query(
            "SELECT COUNT(*) total FROM proveedores"
        );
        const [movimientos] = await pool.query(`
            SELECT
                m.id,
                m.tipo,
                m.fecha,
                m.observacion,
                u.nombre AS usuario
            FROM movimientos m
            LEFT JOIN usuarios u
                ON u.id = m.usuario_id
            ORDER BY m.fecha DESC
            LIMIT 8
        `);
        const totalProductos = productos.length;
        const activos = productos.filter(
            p => p.estado === "activo"
        ).length;
            const totalStock = 0;
            const valorInventario = 0;
            const lowStock = [];
        res.json({
            stats: {
                productos: totalProductos,
                activos,
                inactivos: totalProductos - activos,
                categoria: categoria[0].total,
                marcas: marcas[0].total,
                proveedores: proveedores[0].total,
                totalStock,
                valorInventario
            },
            recent: movimientos,
            lowStock
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    }
});
app.get('/api/productos', async (req, res) => {
  try {

    const [rows] = await pool.query(`
      SELECT
          p.*,

          c.nombre AS categoria,
          m.nombre AS marca,
          pr.nombre AS proveedor

      FROM productos p

      LEFT JOIN categoria c
          ON c.id = p.categoria_id

      LEFT JOIN marcas m
          ON m.id = p.marca_id

      LEFT JOIN proveedores pr
          ON pr.id = p.proveedor_id

      ORDER BY p.nombre ASC
    `);

    res.json(rows);

  } catch (err) {
    handleError(res, err);
  }
});
// ==== CRUD routes ==== //
// Helper for error handling
const handleError = (res, err) => {
    console.error("========== ERROR ==========");
    console.error(err);
    console.error("message:", err.message);
    console.error("code:", err.code);
    console.error("sqlMessage:", err.sqlMessage);
    console.error("sql:", err.sql);
    console.error("===========================");

    res.status(500).json({
        error: err.message
    });
};
// ---- Marcas ----
app.get('/api/marcas', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM marcas');
    res.json(rows);
  } catch (err) { handleError(res, err); }
});



app.post("/api/marcas", async (req, res) => {
    try {

        console.log('POST /api/marcas body:', req.body);

        const { nombre, descripcion } = req.body;

        const id = uuid();

        console.log("UUID:", id);

        await pool.query(
            "INSERT INTO marcas (id, nombre, descripcion) VALUES (?, ?, ?)",
            [id, nombre, descripcion]
        );

        res.json({
            id,
            nombre,
            descripcion
        });

    } catch (err) {
        console.error(err);
        handleError(res, err);
    }
});

app.put('/api/marcas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;
    await pool.query('UPDATE marcas SET nombre = ?, descripcion = ? WHERE id = ?', [nombre, descripcion, id]);
    res.json({ id, nombre, descripcion });
  } catch (err) { handleError(res, err); }
});
app.delete('/api/marcas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM marcas WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) { handleError(res, err); }
});
// ---- Ensure productos table has required columns ----
(async () => {
  try {
    await pool.query('ALTER TABLE productos ADD COLUMN precio_compra DECIMAL(10,2) NOT NULL DEFAULT 0');
  } catch (e) { /* column may already exist */ }
  try {
    await pool.query('ALTER TABLE productos ADD COLUMN precio_venta DECIMAL(10,2) NOT NULL DEFAULT 0');
  } catch (e) { /* column may already exist */ }
  try {
    await pool.query('ALTER TABLE productos ADD COLUMN stock INT NOT NULL DEFAULT 0');
  } catch (e) { /* column may already exist */ }
})();

app.post('/api/productos', async (req, res) => {


    const {
        codigo,
        nombre,
        descripcion,
        categoria_id,
        marca_id,
        proveedor_id,
        precio_compra,
        precio_venta,
        stock,
        stock_minimo,
        estado
    } = req.body;

    const id = uuidv4();

    const sql = `
INSERT INTO productos(
id,
codigo,
nombre,
descripcion,
categoria_id,
marca_id,
proveedor_id,
precio_compra,
precio_venta,
stock,
stock_minimo,
estado
)
VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
`;

    const valores = [
        id,
        codigo,
        nombre,
        descripcion,
        categoria_id || null,
        marca_id || null,
        proveedor_id || null,
        precio_compra || 0,
        precio_venta || 0,
        stock || 0,
        stock_minimo || 5,
        estado
    ];


    try {

        await pool.query(sql, valores);

        res.json({ ok: true });

    } catch(err){

        console.log(err);

        handleError(res,err);

    }

});
app.put('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;

const {
    codigo,
    nombre,
    descripcion,
    categoria_id,
    marca_id,
    proveedor_id,
    precio_compra,
    precio_venta,
    stock,
    stock_minimo,
    estado
} = req.body;

      await pool.query(
    `
    UPDATE productos
    SET
        codigo=?,
        nombre=?,
        descripcion=?,
        categoria_id=?,
        marca_id=?,
        proveedor_id=?,
        precio_compra=?,
        precio_venta=?,
        stock=?,
        stock_minimo=?,
        estado=?
    WHERE id=?
    `,
    [
        codigo,
        nombre,
        descripcion,
        categoria_id || null,
        marca_id || null,
        proveedor_id || null,
        precio_compra || 0,
        precio_venta || 0,
        stock || 0,
        stock_minimo || 5,
        estado,
        id
    ]);

    res.json({
      id,
      codigo,
      nombre,
      marca_id,
      categoria_id,
      precio_compra: precio_compra || 0,
      precio_venta: precio_venta || 0,
      stock: stock || 0,
      estado
    });

  } catch (err) {
    handleError(res, err);
  }
});
app.delete('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM productos WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) { handleError(res, err); }
});




app.get('/api/categorias', async (req, res) => {
  try { const [rows] = await pool.query('SELECT * FROM categoria'); res.json(rows); } catch (err) { handleError(res, err); }
});
app.post('/api/categorias', async (req, res) => {
  try {
    console.log('POST /api/categorias body:', req.body);
    const { nombre, descripcion } = req.body;
    const id = uuid(); // generate UUID for primary key
    console.log('Inserting categoria with id:', id);
    const [result] = await pool.query('INSERT INTO categoria (id, nombre, descripcion) VALUES (?, ?, ?)', [id, nombre, descripcion]);
    res.json({ id, nombre, descripcion });
  } catch (err) { handleError(res, err); }
});
app.put('/api/categorias/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;
    await pool.query('UPDATE categoria SET nombre = ?, descripcion = ? WHERE id = ?', [nombre, descripcion, id]);
    res.json({ id, nombre, descripcion });
  } catch (err) { handleError(res, err); }
});
app.delete('/api/categorias/:id', async (req, res) => {
  try { const { id } = req.params; await pool.query('DELETE FROM categoria WHERE id = ?', [id]); res.json({ success: true }); } catch (err) { handleError(res, err); }
});


app.post('/api/proveedores', async (req, res) => {
  try {
    console.log('POST /api/proveedores body:', req.body);
    const { nombre, contacto, telefono, email, direccion } = req.body;
    const id = uuid(); // generate UUID
    console.log('Inserting proveedor with id:', id);
    const [result] = await pool.query(
      'INSERT INTO proveedores (id, nombre, contacto, telefono, email, direccion) VALUES (?, ?, ?, ?, ?, ?)',
      [id, nombre, contacto, telefono, email, direccion]
    );
    res.json({ id, nombre, contacto, telefono, email, direccion });
  } catch (err) {
    handleError(res, err);
  }
});
app.get('/api/proveedores', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM proveedores');
    res.json(rows);
  } catch (err) { handleError(res, err); }
});

app.put('/api/proveedores/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, contacto, telefono, email, direccion } = req.body;
    await pool.query('UPDATE proveedores SET nombre = ?, contacto = ?, telefono = ?, email = ?, direccion = ? WHERE id = ?', [nombre, contacto, telefono, email, direccion, id]);
    res.json({ id, nombre, contacto, telefono, email, direccion });
  } catch (err) { handleError(res, err); }
});

app.delete('/api/proveedores/:id', async (req, res) => {
  try { const { id } = req.params; await pool.query('DELETE FROM proveedores WHERE id = ?', [id]); res.json({ success: true }); } catch (err) { handleError(res, err); }
});
// ---- Usuarios ----
app.get('/api/usuarios', async (req, res) => {
  try { const [rows] = await pool.query('SELECT * FROM usuarios'); res.json(rows); } catch (err) { handleError(res, err); }
});
app.post('/api/usuarios', async (req, res) => {
  try {
    const { nombre, email, activo } = req.body;
    const [result] = await pool.query('INSERT INTO usuarios (nombre, email, activo) VALUES (?, ?, ?)', [nombre, email, activo]);
    res.json({ id: result.insertId, nombre, email, activo });
  } catch (err) { handleError(res, err); }
});
app.put('/api/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, activo } = req.body;
    await pool.query('UPDATE usuarios SET nombre = ?, email = ?, activo = ? WHERE id = ?', [nombre, email, activo, id]);
    res.json({ id, nombre, email, activo });
  } catch (err) { handleError(res, err); }
});
app.delete('/api/usuarios/:id', async (req, res) => {
  try { const { id } = req.params; await pool.query('DELETE FROM usuarios WHERE id = ?', [id]); res.json({ success: true }); } catch (err) { handleError(res, err); }
});
// ---- Movimientos ----
app.get('/api/movimientos', async (req, res) => {
  try { const [rows] = await pool.query('SELECT * FROM movimientos'); res.json(rows); } catch (err) { handleError(res, err); }
});
app.post('/api/movimientos', async (req, res) => {
  try {
    const { tipo, fecha, observacion, usuario_id } = req.body;
    const [result] = await pool.query('INSERT INTO movimientos (tipo, fecha, observacion, usuario_id) VALUES (?, ?, ?, ?)', [tipo, fecha, observacion, usuario_id]);
    res.json({ id: result.insertId, tipo, fecha, observacion, usuario_id });
  } catch (err) { handleError(res, err); }
});
app.put('/api/movimientos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo, fecha, observacion, usuario_id } = req.body;
    await pool.query('UPDATE movimientos SET tipo = ?, fecha = ?, observacion = ?, usuario_id = ? WHERE id = ?', [tipo, fecha, observacion, usuario_id, id]);
    res.json({ id, tipo, fecha, observacion, usuario_id });
  } catch (err) { handleError(res, err); }
});
app.delete('/api/movimientos/:id', async (req, res) => {
  try { const { id } = req.params; await pool.query('DELETE FROM movimientos WHERE id = ?', [id]); res.json({ success: true }); } catch (err) { handleError(res, err); }
});

app.get('/api/detalle_movimiento/count', async (req, res) => {
  try {
    const { producto_id } = req.query;

    const [rows] = await pool.query(
      `SELECT COUNT(*) AS count
       FROM detalle_movimiento
       WHERE producto_id = ?`,
      [producto_id]
    );

    res.json(rows[0]);

  } catch (err) {
    handleError(res, err);
  }
}); 

// ---- Detalle Movimiento ----
app.get('/api/detalle_movimiento', async (req, res) => {
  try { const [rows] = await pool.query('SELECT * FROM detalle_movimiento'); res.json(rows); } catch (err) { handleError(res, err); }
});
app.post('/api/detalle_movimiento', async (req, res) => {
  try {
    const { movimiento_id, producto_id, cantidad, precio_unitario } = req.body;
    const [result] = await pool.query(
      'INSERT INTO detalle_movimiento (movimiento_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
      [movimiento_id, producto_id, cantidad, precio_unitario]
    );
    res.json({ id: result.insertId, movimiento_id, producto_id, cantidad, precio_unitario });
  } catch (err) { handleError(res, err); }
});
app.put('/api/detalle_movimiento/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { movimiento_id, producto_id, cantidad, precio_unitario } = req.body;
    await pool.query(
      'UPDATE detalle_movimiento SET movimiento_id = ?, producto_id = ?, cantidad = ?, precio_unitario = ? WHERE id = ?',
      [movimiento_id, producto_id, cantidad, precio_unitario, id]
    );
    res.json({ id, movimiento_id, producto_id, cantidad, precio_unitario });
  } catch (err) { handleError(res, err); }
});
app.delete('/api/detalle_movimiento/:id', async (req, res) => {
  try { const { id } = req.params; await pool.query('DELETE FROM detalle_movimiento WHERE id = ?', [id]); res.json({ success: true }); } catch (err) { handleError(res, err); }
});
// Start server
app.listen(port, () => {
    console.log(`Backend listening on http://localhost:${port}`);
});
//