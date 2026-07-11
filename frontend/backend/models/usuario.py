from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from database import Base


class Usuario(Base):

    __tablename__ = "usuarios"


    id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )


    nombre = Column(
        String(100),
        nullable=False
    )


    username = Column(
        String(50),
        unique=True,
        nullable=False
    )


    password = Column(
        String(255),
        nullable=False
    )


    activo = Column(
        Boolean,
        default=True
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
        back_populates="usuario"
    )