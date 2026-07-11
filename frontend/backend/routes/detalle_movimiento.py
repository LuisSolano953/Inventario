from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models.schemas import DetalleCreate, DetalleUpdate

from models.detalle_movimiento import DetalleMovimiento
from models.producto import Producto


router = APIRouter(
    prefix="/detalle-movimiento",
    tags=["Detalle Movimiento"]
)



# ==========================================
# LISTAR DETALLES POR MOVIMIENTO
# ==========================================

@router.get("/movimiento/{movimiento_id}")
def listar_detalle_por_movimiento(
    movimiento_id: str,
    db: Session = Depends(get_db)
):

    detalles = (
        db.query(DetalleMovimiento)
        .options(
            joinedload(
                DetalleMovimiento.producto
            )
        )
        .filter(
            DetalleMovimiento.movimiento_id == movimiento_id
        )
        .order_by(
            DetalleMovimiento.created_at.asc()
        )
        .all()
    )


    resultado = []

    for detalle in detalles:

        resultado.append({
            "id": detalle.id,
            "producto_id": detalle.producto_id,
            "cantidad": detalle.cantidad,
            "precio_unitario": detalle.precio_unitario,
            "created_at": detalle.created_at,
            "productos": {
                "id": detalle.producto.id,
                "codigo": detalle.producto.codigo,
                "nombre": detalle.producto.nombre
            } if detalle.producto else None
        })


    return resultado



# ==========================================
# OBTENER DETALLE
# ==========================================

@router.get("/{detalle_id}")
def obtener_detalle(
    detalle_id: str,
    db: Session = Depends(get_db)
):

    detalle = (
        db.query(DetalleMovimiento)
        .options(
            joinedload(
                DetalleMovimiento.producto
            )
        )
        .filter(
            DetalleMovimiento.id == detalle_id
        )
        .first()
    )


    if not detalle:
        raise HTTPException(
            status_code=404,
            detail="Detalle no encontrado"
        )


    return {
        "id": detalle.id,
        "producto_id": detalle.producto_id,
        "cantidad": detalle.cantidad,
        "precio_unitario": detalle.precio_unitario,
        "productos": {
            "id": detalle.producto.id,
            "codigo": detalle.producto.codigo,
            "nombre": detalle.producto.nombre
        } if detalle.producto else None
    }



# ==========================================
# CREAR DETALLE
# ==========================================

@router.post("/", status_code=201)
def agregar_detalle(
    body: DetalleCreate,
    db: Session = Depends(get_db)
):

    existe = (
        db.query(DetalleMovimiento)
        .filter(
            DetalleMovimiento.movimiento_id == body.movimiento_id,
            DetalleMovimiento.producto_id == body.producto_id
        )
        .first()
    )


    if existe:
        raise HTTPException(
            status_code=409,
            detail="Este producto ya está en el movimiento. Edita la cantidad existente."
        )


    if body.cantidad == 0:
        raise HTTPException(
            status_code=400,
            detail="La cantidad no puede ser cero"
        )


    detalle = DetalleMovimiento(
        movimiento_id=body.movimiento_id,
        producto_id=body.producto_id,
        cantidad=body.cantidad,
        precio_unitario=body.precio_unitario
    )


    db.add(detalle)
    db.commit()
    db.refresh(detalle)


    return detalle



# ==========================================
# ACTUALIZAR DETALLE
# ==========================================

@router.put("/{detalle_id}")
def actualizar_detalle(
    detalle_id: str,
    body: DetalleUpdate,
    db: Session = Depends(get_db)
):

    detalle = (
        db.query(DetalleMovimiento)
        .filter(
            DetalleMovimiento.id == detalle_id
        )
        .first()
    )


    if not detalle:
        raise HTTPException(
            status_code=404,
            detail="Detalle no encontrado"
        )


    datos = body.model_dump(
        exclude_none=True
    )


    if not datos:
        raise HTTPException(
            status_code=400,
            detail="No se enviaron campos para actualizar"
        )


    if "cantidad" in datos and datos["cantidad"] == 0:
        raise HTTPException(
            status_code=400,
            detail="La cantidad no puede ser cero"
        )


    for campo, valor in datos.items():
        setattr(
            detalle,
            campo,
            valor
        )


    db.commit()
    db.refresh(detalle)


    return detalle



# ==========================================
# ELIMINAR DETALLE
# ==========================================

@router.delete("/{detalle_id}", status_code=204)
def eliminar_detalle(
    detalle_id: str,
    db: Session = Depends(get_db)
):

    detalle = (
        db.query(DetalleMovimiento)
        .filter(
            DetalleMovimiento.id == detalle_id
        )
        .first()
    )


    if not detalle:
        raise HTTPException(
            status_code=404,
            detail="Detalle no encontrado"
        )


    db.delete(detalle)
    db.commit()


    return None