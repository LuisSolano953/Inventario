from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from database import Base


class Marca(Base):

    __tablename__ = "marcas"


    id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )


    nombre = Column(
        String(100),
        nullable=False
    )


    descripcion = Column(
        String(255),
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


    # Relación con productos
    productos = relationship(
        "Producto",
        back_populates="marca"
    )