from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.sql import func
import uuid
from sqlalchemy.orm import relationship

from database import Base


class Categoria(Base):

    __tablename__ = "categoria"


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
    productos = relationship(
    "Producto",
    back_populates="categoria"
)