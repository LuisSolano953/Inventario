from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from database import Base


class Proveedor(Base):

    __tablename__ = "proveedores"


    id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )


    nombre = Column(
        String(100),
        nullable=False
    )


    contacto = Column(
        String(100),
        nullable=True
    )


    telefono = Column(
        String(50),
        nullable=True
    )


    email = Column(
        String(100),
        nullable=True
    )


    direccion = Column(
        String(200),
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


    # Relación con movimientos
    movimientos = relationship(
        "Movimiento",
        back_populates="proveedor"
    )