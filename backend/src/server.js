import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import productosRouter from './routes/productos.js';
import proveedoresRouter from './routes/proveedores.js';
import comprasRouter from './routes/compras.js';
import ventasRouter from './routes/ventas.js';
import movimientosRouter from './routes/movimientos.js';
import entradasRouter from './routes/entradas.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Mount routers
app.use('/api/productos', productosRouter);
app.use('/api/proveedores', proveedoresRouter);
app.use('/api/compras', comprasRouter);
app.use('/api/ventas', ventasRouter);
app.use('/api/movimientos', movimientosRouter);
app.use('/api/entradas', entradasRouter); // Alias for compras

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
