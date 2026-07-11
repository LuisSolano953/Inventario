from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.schemas import CategoriaCreate, CategoriaUpdate
from models.categoria import Categoria
from models.producto import Producto


router = APIRouter(
    prefix="/categorias",
    tags=["Categorias"]
)


# =========================
# LISTAR CATEGORIAS
# =========================

@router.get("/")
def listar_categorias(
    search: str = "",
    db: Session = Depends(get_db)
):

    query = db.query(Categoria)

    if search:
        query = query.filter(
            Categoria.nombre.ilike(f"%{search}%")
        )

    categorias = query.order_by(
        Categoria.nombre.asc()
    ).all()


    return categorias



# =========================
# OBTENER CATEGORIA
# =========================

@router.get("/{categoria_id}")
def obtener_categoria(
    categoria_id: str,
    db: Session = Depends(get_db)
):

    categoria = (
        db.query(Categoria)
        .filter(Categoria.id == categoria_id)
        .first()
    )


    if not categoria:
        raise HTTPException(
            status_code=404,
            detail="Categoría no encontrada"
        )


    return categoria



# =========================
# CREAR CATEGORIA
# =========================

@router.post("/", status_code=201)
def crear_categoria(
    body: CategoriaCreate,
    db: Session = Depends(get_db)
):

    categoria = Categoria(
        nombre=body.nombre,
        descripcion=body.descripcion
    )


    db.add(categoria)
    db.commit()
    db.refresh(categoria)


    return categoria



# =========================
# ACTUALIZAR CATEGORIA
# =========================

@router.put("/{categoria_id}")
def actualizar_categoria(
    categoria_id: str,
    body: CategoriaUpdate,
    db: Session = Depends(get_db)
):

    categoria = (
        db.query(Categoria)
        .filter(Categoria.id == categoria_id)
        .first()
    )


    if not categoria:
        raise HTTPException(
            status_code=404,
            detail="Categoría no encontrada"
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
            categoria,
            campo,
            valor
        )


    db.commit()
    db.refresh(categoria)


    return categoria



# =========================
# ELIMINAR CATEGORIA
# =========================

@router.delete("/{categoria_id}", status_code=204)
def eliminar_categoria(
    categoria_id: str,
    db: Session = Depends(get_db)
):


    productos = (
        db.query(Producto)
        .filter(
            Producto.categoria_id == categoria_id
        )
        .count()
    )


    if productos > 0:

        raise HTTPException(
            status_code=409,
            detail=f"No se puede eliminar: {productos} producto(s) usan esta categoría"
        )


    categoria = (
        db.query(Categoria)
        .filter(Categoria.id == categoria_id)
        .first()
    )


    if not categoria:
        raise HTTPException(
            status_code=404,
            detail="Categoría no encontrada"
        )


    db.delete(categoria)
    db.commit()


    return None