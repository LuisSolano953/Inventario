import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import productosRouter from "./routes/productos.js";
import categoriasRouter from "./routes/categorias.js";
import marcasRouter from "./routes/marcas.js";
import proveedoresRouter from "./routes/proveedores.js";
import entradasRouter from "./routes/entradas.js";
import ventasRouter from "./routes/ventas.js";
import dashboardRouter from "./routes/dashboard.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.body && Object.keys(req.body).length) {
    console.log('🔎 Body:', JSON.stringify(req.body));
  }
  next();
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Mount routers
app.use("/api/productos", productosRouter);
app.use("/api/categorias", categoriasRouter);
app.use("/api/marcas", marcasRouter);
app.use("/api/proveedores", proveedoresRouter);
app.use("/api/entradas", entradasRouter);
app.use("/api/ventas", ventasRouter);
app.use("/api/dashboard", dashboardRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("========== SERVER ERROR ==========");
  console.error(err);
  console.error("==================================");
  res.status(500).json({
    error: err.message || "Internal Server Error"
  });
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});