from pydantic import BaseModel
from typing import Optional
from datetime import date


# ── Categorias ─────────────────────────────────────────────
class CategoriaCreate(BaseModel):
    nombre: str
    descripcion: Optional[str] = None


class CategoriaUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None


# ── Marcas ──────────────────────────────────────────────────
class MarcaCreate(BaseModel):
    nombre: str
    descripcion: Optional[str] = None


class MarcaUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None


# ── Proveedores ─────────────────────────────────────────────
class ProveedorCreate(BaseModel):
    nombre: str
    contacto: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    direccion: Optional[str] = None


class ProveedorUpdate(BaseModel):
    nombre: Optional[str] = None
    contacto: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    direccion: Optional[str] = None


# ── Usuarios ────────────────────────────────────────────────
class UsuarioCreate(BaseModel):
    nombre: str
    username: str
    password: str
    activo: bool = True


class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None
    activo: Optional[bool] = None


class UsuarioLogin(BaseModel):
    username: str
    password: str


# ── Productos ────────────────────────────────────────────────
class ProductoCreate(BaseModel):
    codigo: str
    nombre: str
    descripcion: Optional[str] = None
    precio_compra: float = 0.0
    precio_venta: float = 0.0
    categoria_id: Optional[str] = None
    marca_id: Optional[str] = None
    estado: str = "activo"


class ProductoUpdate(BaseModel):
    codigo: Optional[str] = None
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    precio_compra: Optional[float] = None
    precio_venta: Optional[float] = None
    categoria_id: Optional[str] = None
    marca_id: Optional[str] = None
    estado: Optional[str] = None


# ── Movimientos ──────────────────────────────────────────────
class MovimientoCreate(BaseModel):
    tipo: str  # entrada | salida | ajuste
    usuario_id: str
    proveedor_id: Optional[str] = None
    fecha: date
    observacion: Optional[str] = None


class MovimientoUpdate(BaseModel):
    tipo: Optional[str] = None
    proveedor_id: Optional[str] = None
    fecha: Optional[date] = None
    observacion: Optional[str] = None


# ── Detalle Movimiento ────────────────────────────────────────
class DetalleCreate(BaseModel):
    movimiento_id: str
    producto_id: str
    cantidad: int
    precio_unitario: float = 0.0


class DetalleUpdate(BaseModel):
    cantidad: Optional[int] = None
    precio_unitario: Optional[float] = None
