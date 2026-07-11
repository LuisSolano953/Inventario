from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.schemas import MarcaCreate, MarcaUpdate

from models.marca import Marca
from models.producto import Producto


router = APIRouter(
    prefix="/marcas",
    tags=["Marcas"]
)



# =====================================
# LISTAR MARCAS
# =====================================

@router.get("/")
def listar_marcas(
    search: str = "",
    db: Session = Depends(get_db)
):

    query = db.query(Marca)


    if search:
        query = query.filter(
            Marca.nombre.ilike(
                f"%{search}%"
            )
        )


    return query.order_by(
        Marca.nombre.asc()
    ).all()



# =====================================
# OBTENER MARCA
# =====================================

@router.get("/{marca_id}")
def obtener_marca(
    marca_id: str,
    db: Session = Depends(get_db)
):

    marca = (
        db.query(Marca)
        .filter(
            Marca.id == marca_id
        )
        .first()
    )


    if not marca:
        raise HTTPException(
            status_code=404,
            detail="Marca no encontrada"
        )


    return marca



# =====================================
# CREAR MARCA
# =====================================

@router.post("/", status_code=201)
def crear_marca(
    body: MarcaCreate,
    db: Session = Depends(get_db)
):

    marca = Marca(
        nombre=body.nombre,
        descripcion=body.descripcion
    )


    db.add(marca)
    db.commit()
    db.refresh(marca)


    return marca



# =====================================
# ACTUALIZAR MARCA
# =====================================

@router.put("/{marca_id}")
def actualizar_marca(
    marca_id: str,
    body: MarcaUpdate,
    db: Session = Depends(get_db)
):

    marca = (
        db.query(Marca)
        .filter(
            Marca.id == marca_id
        )
        .first()
    )


    if not marca:
        raise HTTPException(
            status_code=404,
            detail="Marca no encontrada"
        )


    datos = body.model_dump(
        exclude_none=True
    )


    if not datos:
        raise HTTPException(
            status_code=400,
            detail="No se enviaron campos para actualizar"
        )


    for campo, valor in datos.items():
        setattr(
            marca,
            campo,
            valor
        )


    db.commit()
    db.refresh(marca)


    return marca



# =====================================
# ELIMINAR MARCA
# =====================================

@router.delete("/{marca_id}", status_code=204)
def eliminar_marca(
    marca_id: str,
    db: Session = Depends(get_db)
):

    marca = (
        db.query(Marca)
        .filter(
            Marca.id == marca_id
        )
        .first()
    )


    if not marca:
        raise HTTPException(
            status_code=404,
            detail="Marca no encontrada"
        )


    productos = (
        db.query(Producto)
        .filter(
            Producto.marca_id == marca_id
        )
        .count()
    )


    if productos > 0:

        raise HTTPException(
            status_code=409,
            detail=f"No se puede eliminar: {productos} producto(s) usan esta marca"
        )


    db.delete(marca)
    db.commit()


    return None