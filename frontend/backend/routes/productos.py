from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_

from database import get_db
from models.schemas import ProductoCreate, ProductoUpdate

from models.producto import Producto
from models.detalle_movimiento import DetalleMovimiento


router = APIRouter(
    prefix="/productos",
    tags=["Productos"]
)



# ======================================
# LISTAR PRODUCTOS
# ======================================

@router.get("/")
def listar_productos(
    search: str = "",
    categoria: str = "",
    marca: str = "",
    estado: str = "",
    db: Session = Depends(get_db)
):

    query = db.query(Producto)


    if search:
        query = query.filter(
            or_(
                Producto.nombre.ilike(f"%{search}%"),
                Producto.codigo.ilike(f"%{search}%")
            )
        )


    if categoria:
        query = query.filter(
            Producto.categoria_id == categoria
        )


    if marca:
        query = query.filter(
            Producto.marca_id == marca
        )


    if estado:
        query = query.filter(
            Producto.estado == estado
        )


    return (
        query
        .order_by(
            Producto.nombre.asc()
        )
        .all()
    )



# ======================================
# OBTENER PRODUCTO
# ======================================

@router.get("/{producto_id}")
def obtener_producto(
    producto_id: str,
    db: Session = Depends(get_db)
):

    producto = (
        db.query(Producto)
        .filter(
            Producto.id == producto_id
        )
        .first()
    )


    if not producto:
        raise HTTPException(
            status_code=404,
            detail="Producto no encontrado"
        )


    return producto



# ======================================
# CREAR PRODUCTO
# ======================================

@router.post("/", status_code=201)
def crear_producto(
    body: ProductoCreate,
    db: Session = Depends(get_db)
):

    existe = (
        db.query(Producto)
        .filter(
            Producto.codigo == body.codigo
        )
        .first()
    )


    if existe:
        raise HTTPException(
            status_code=400,
            detail="El código del producto ya existe"
        )


    producto = Producto(
        codigo=body.codigo,
        nombre=body.nombre,
        descripcion=body.descripcion,
        precio_compra=body.precio_compra,
        precio_venta=body.precio_venta,
        categoria_id=body.categoria_id,
        marca_id=body.marca_id,
        estado=body.estado
    )


    db.add(producto)
    db.commit()
    db.refresh(producto)


    return producto



# ======================================
# ACTUALIZAR PRODUCTO
# ======================================

@router.put("/{producto_id}")
def actualizar_producto(
    producto_id: str,
    body: ProductoUpdate,
    db: Session = Depends(get_db)
):

    producto = (
        db.query(Producto)
        .filter(
            Producto.id == producto_id
        )
        .first()
    )


    if not producto:
        raise HTTPException(
            status_code=404,
            detail="Producto no encontrado"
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
            producto,
            campo,
            valor
        )


    db.commit()
    db.refresh(producto)


    return producto



# ======================================
# ELIMINAR PRODUCTO
# ======================================

@router.delete("/{producto_id}", status_code=204)
def eliminar_producto(
    producto_id: str,
    db: Session = Depends(get_db)
):

    producto = (
        db.query(Producto)
        .filter(
            Producto.id == producto_id
        )
        .first()
    )


    if not producto:
        raise HTTPException(
            status_code=404,
            detail="Producto no encontrado"
        )


    tiene_movimientos = (
        db.query(DetalleMovimiento)
        .filter(
            DetalleMovimiento.producto_id == producto_id
        )
        .count()
    )


    if tiene_movimientos > 0:

        # Soft delete
        producto.estado = "inactivo"

    else:

        db.delete(producto)



    db.commit()


    return None



# ======================================
# DESACTIVAR PRODUCTO
# ======================================

@router.patch("/{producto_id}/desactivar")
def desactivar_producto(
    producto_id: str,
    db: Session = Depends(get_db)
):

    producto = (
        db.query(Producto)
        .filter(
            Producto.id == producto_id
        )
        .first()
    )


    if not producto:
        raise HTTPException(
            status_code=404,
            detail="Producto no encontrado"
        )


    producto.estado = "inactivo"

    db.commit()
    db.refresh(producto)


    return producto



# ======================================
# ACTIVAR PRODUCTO
# ======================================

@router.patch("/{producto_id}/activar")
def activar_producto(
    producto_id: str,
    db: Session = Depends(get_db)
):

    producto = (
        db.query(Producto)
        .filter(
            Producto.id == producto_id
        )
        .first()
    )


    if not producto:
        raise HTTPException(
            status_code=404,
            detail="Producto no encontrado"
        )


    producto.estado = "activo"

    db.commit()
    db.refresh(producto)


    return producto