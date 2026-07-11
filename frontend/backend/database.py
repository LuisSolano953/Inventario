from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv
import os


load_dotenv()


# ==========================
# CONFIGURACIÓN MYSQL
# ==========================

DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "luis200513")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "inventario")


DATABASE_URL = (
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}"
    f"@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)


# ==========================
# CONEXIÓN BASE DE DATOS
# ==========================

engine = create_engine(
    DATABASE_URL,
    echo=True
)


# ==========================
# SESIONES
# ==========================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# ==========================
# BASE DE MODELOS
# ==========================

Base = declarative_base()


# ==========================
# DEPENDENCIA FASTAPI
# ==========================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()



# ==========================
# CREAR TABLAS
# ==========================

def create_tables():

    # Importar modelos para que SQLAlchemy los registre
    from models import (
        categoria,
        marca,
        proveedor,
        usuario,
        producto,
        movimiento,
        detalle_movimiento
    )

    Base.metadata.create_all(bind=engine)