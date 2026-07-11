from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import uuid


class DetalleMovimiento(Base):

    __tablename__ = "detalle_movimiento"


    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )


    movimiento_id = Column(
        String(36),
        ForeignKey(
            "movimientos.id",
            ondelete="CASCADE"
        ),
        nullable=False
    )


    producto_id = Column(
        String(36),
        ForeignKey(
            "productos.id",
            ondelete="RESTRICT"
        ),
        nullable=False
    )


    cantidad = Column(
        Integer,
        nullable=False
    )


    precio_unitario = Column(
        Float,
        default=0
    )


    created_at = Column(
        DateTime,
        server_default=func.now()
    )


    movimiento = relationship(
        "Movimiento",
        back_populates="detalles"
    )


    producto = relationship(
        "Producto",
        back_populates="detalles"
    )