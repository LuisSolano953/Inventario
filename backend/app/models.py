# backend/app/models.py

from sqlalchemy import Column, String, Integer, Float, Date, Text, ForeignKey, SmallInteger, DateTime, func
from sqlalchemy.orm import relationship
from .database import Base

class Categoria(Base):
    __tablename__ = "categoria"
    id = Column(String(36), primary_key=True)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(String(255))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    productos = relationship("Producto", back_populates="categoria")

class Marca(Base):
    __tablename__ = "marcas"
    id = Column(String(36), primary_key=True)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(String(255))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    productos = relationship("Producto", back_populates="marca")

class Proveedor(Base):
    __tablename__ = "proveedores"
    id = Column(String(36), primary_key=True)
    nombre = Column(String(100), nullable=False)
    contacto = Column(String(100))
    telefono = Column(String(50))
    email = Column(String(100))
    direccion = Column(String(200))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class Usuario(Base):
    __tablename__ = "usuarios"
    id = Column(String(36), primary_key=True)
    nombre = Column(String(100), nullable=False)
    username = Column(String(50), unique=True, nullable=False)
    password = Column(String(255), nullable=False)  # hashed
    activo = Column(SmallInteger, default=1)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class Producto(Base):
    __tablename__ = "productos"
    id = Column(String(36), primary_key=True)
    codigo = Column(String(50), unique=True, nullable=False)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(String(255))
    precio_compra = Column(Float)
    precio_venta = Column(Float)
    categoria_id = Column(String(36), ForeignKey("categoria.id"))
    marca_id = Column(String(36), ForeignKey("marcas.id"))
    estado = Column(String(20))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    categoria = relationship("Categoria", back_populates="productos")
    marca = relationship("Marca", back_populates="productos")
    detalle = relationship("DetalleMovimiento", back_populates="producto")

class Movimiento(Base):
    __tablename__ = "movimientos"
    id = Column(String(36), primary_key=True)
    tipo = Column(String(20), nullable=False)  # entrada, salida, venta
    usuario_id = Column(String(36), ForeignKey("usuarios.id"), nullable=False)
    proveedor_id = Column(String(36), ForeignKey("proveedores.id"))
    fecha = Column(Date, nullable=False)
    observacion = Column(Text)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    detalle = relationship("DetalleMovimiento", back_populates="movimiento")

class DetalleMovimiento(Base):
    __tablename__ = "detalle_movimiento"
    id = Column(String(36), primary_key=True)
    movimiento_id = Column(String(36), ForeignKey("movimientos.id"), nullable=False)
    producto_id = Column(String(36), ForeignKey("productos.id"), nullable=False)
    cantidad = Column(Integer, nullable=False)
    precio_unitario = Column(Float)
    created_at = Column(DateTime, server_default=func.now())
    movimiento = relationship("Movimiento", back_populates="detalle")
    producto = relationship("Producto", back_populates="detalle")
