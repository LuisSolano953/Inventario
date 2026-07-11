from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from database import create_tables

from routes import (
    categorias,
    marcas,
    proveedores,
    usuarios,
    productos,
    movimientos,
    detalle_movimiento
)


load_dotenv()


app = FastAPI(
    title="Sistema de Inventario - Taller de Repuestos",
    description="API REST para gestión de inventario de repuestos",
    version="1.0.0"
)


# =====================================================
# CREAR BASE DE DATOS Y TABLAS AL INICIAR EL SERVIDOR
# =====================================================

@app.on_event("startup")
def iniciar_sistema():
    create_tables()



# =====================================================
# CONFIGURACIÓN CORS
# =====================================================

allowed_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000"
).split(",")


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# =====================================================
# REGISTRO DE ROUTERS
# =====================================================

app.include_router(categorias.router)
app.include_router(marcas.router)
app.include_router(proveedores.router)
app.include_router(usuarios.router)
app.include_router(productos.router)
app.include_router(movimientos.router)
app.include_router(detalle_movimiento.router)



# =====================================================
# RUTAS PRINCIPALES
# =====================================================

@app.get("/")
def root():

    return {
        "mensaje": "API de Inventario - Taller de Repuestos",
        "version": "1.0.0",
        "docs": "/docs"
    }



@app.get("/health")
def health():

    return {
        "status": "ok"
    }



# =====================================================
# EJECUTAR
# =====================================================
# uvicorn main:app --reload --port 8000