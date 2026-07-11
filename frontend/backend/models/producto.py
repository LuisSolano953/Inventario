from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from database import Base


class Producto(Base):

    __tablename__ = "productos"


    id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )


    codigo = Column(
        String(50),
        unique=True,
        nullable=False
    )


    nombre = Column(
        String(100),
        nullable=False
    )


    descripcion = Column(
        String(255)
    )


    precio_compra = Column(
        Float,
        default=0
    )


    precio_venta = Column(
        Float,
        default=0
    )


    categoria_id = Column(
        CHAR(36),
        ForeignKey(
            "categoria.id",
            ondelete="SET NULL"
        )
    )


    marca_id = Column(
        CHAR(36),
        ForeignKey(
            "marcas.id",
            ondelete="SET NULL"
        )
    )


    estado = Column(
        String(20),
        default="activo"
    )


    created_at = Column(
        DateTime,
        server_default=func.now()
    )


    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )


    categoria = relationship(
        "Categoria",
        back_populates="productos"
    )


    marca = relationship(
        "Marca",
        back_populates="productos"
    )


    detalles = relationship(
        "DetalleMovimiento",
        back_populates="producto"
    )