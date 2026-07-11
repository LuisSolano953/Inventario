from sqlalchemy import Column, String, Text, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import uuid


class Movimiento(Base):

    __tablename__ = "movimientos"


    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )


    tipo = Column(
        String(20),
        nullable=False
    )


    usuario_id = Column(
        String(36),
        ForeignKey(
            "usuarios.id",
            ondelete="RESTRICT"
        ),
        nullable=False
    )


    proveedor_id = Column(
        String(36),
        ForeignKey(
            "proveedores.id",
            ondelete="SET NULL"
        ),
        nullable=True
    )


    fecha = Column(
        Date,
        nullable=False
    )


    observacion = Column(
        Text,
        nullable=True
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


    usuario = relationship(
        "Usuario",
        back_populates="movimientos"
    )


    proveedor = relationship(
        "Proveedor",
        back_populates="movimientos"
    )


    detalles = relationship(
        "DetalleMovimiento",
        back_populates="movimiento",
        cascade="all, delete"
    )