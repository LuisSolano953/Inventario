from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models.schemas import MovimientoCreate, MovimientoUpdate

from models.movimiento import Movimiento
from models.usuario import Usuario
from models.proveedor import Proveedor
from models.detalle_movimiento import DetalleMovimiento


router = APIRouter(
    prefix="/movimientos",
    tags=["Movimientos"]
)



# ======================================
# LISTAR MOVIMIENTOS
# ======================================

@router.get("/")
def listar_movimientos(
    search: str = "",
    tipo: str = "",
    db: Session = Depends(get_db)
):

    query = (
        db.query(Movimiento)
        .options(
            joinedload(Movimiento.usuario),
            joinedload(Movimiento.proveedor)
        )
    )


    if tipo:
        query = query.filter(
            Movimiento.tipo == tipo
        )


    movimientos = (
        query
        .order_by(
            Movimiento.created_at.desc()
        )
        .all()
    )


    data = []


    for movimiento in movimientos:

        item = {
            "id": movimiento.id,
            "tipo": movimiento.tipo,
            "fecha": movimiento.fecha,
            "observacion": movimiento.observacion,
            "created_at": movimiento.created_at,

            "usuarios": {
                "nombre": movimiento.usuario.nombre
            } if movimiento.usuario else None,

            "proveedores": {
                "nombre": movimiento.proveedor.nombre
            } if movimiento.proveedor else None
        }


        data.append(item)



    if search:

        s = search.lower()


        data = [
            m for m in data
            if
            s in (m["observacion"] or "").lower()
            or
            s in ((m["usuarios"] or {}).get("nombre","")).lower()
            or
            s in ((m["proveedores"] or {}).get("nombre","")).lower()
        ]


    return data




# ======================================
# OBTENER MOVIMIENTO
# ======================================

@router.get("/{movimiento_id}")
def obtener_movimiento(
    movimiento_id: str,
    db: Session = Depends(get_db)
):

    movimiento = (
        db.query(Movimiento)
        .options(
            joinedload(Movimiento.usuario),
            joinedload(Movimiento.proveedor)
        )
        .filter(
            Movimiento.id == movimiento_id
        )
        .first()
    )


    if not movimiento:

        raise HTTPException(
            status_code=404,
            detail="Movimiento no encontrado"
        )


    return {
        "id": movimiento.id,
        "tipo": movimiento.tipo,
        "fecha": movimiento.fecha,
        "observacion": movimiento.observacion,
        "created_at": movimiento.created_at,

        "usuarios": {
            "nombre": movimiento.usuario.nombre
        } if movimiento.usuario else None,

        "proveedores": {
            "nombre": movimiento.proveedor.nombre
        } if movimiento.proveedor else None
    }





# ======================================
# CREAR MOVIMIENTO
# ======================================

@router.post("/", status_code=201)
def crear_movimiento(
    body: MovimientoCreate,
    db: Session = Depends(get_db)
):

    movimiento = Movimiento(

        tipo=body.tipo,

        usuario_id=body.usuario_id,

        proveedor_id=body.proveedor_id,

        fecha=body.fecha,

        observacion=body.observacion
    )


    db.add(movimiento)

    db.commit()

    db.refresh(movimiento)


    return movimiento





# ======================================
# ACTUALIZAR MOVIMIENTO
# ======================================

@router.put("/{movimiento_id}")
def actualizar_movimiento(
    movimiento_id: str,
    body: MovimientoUpdate,
    db: Session = Depends(get_db)
):

    movimiento = (
        db.query(Movimiento)
        .filter(
            Movimiento.id == movimiento_id
        )
        .first()
    )


    if not movimiento:

        raise HTTPException(
            status_code=404,
            detail="Movimiento no encontrado"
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
            movimiento,
            campo,
            valor
        )


    db.commit()

    db.refresh(movimiento)


    return movimiento





# ======================================
# ELIMINAR MOVIMIENTO
# ======================================

@router.delete("/{movimiento_id}", status_code=204)
def eliminar_movimiento(
    movimiento_id: str,
    db: Session = Depends(get_db)
):


    movimiento = (
        db.query(Movimiento)
        .filter(
            Movimiento.id == movimiento_id
        )
        .first()
    )


    if not movimiento:

        raise HTTPException(
            status_code=404,
            detail="Movimiento no encontrado"
        )



    # borrar detalles primero
    db.query(DetalleMovimiento).filter(
        DetalleMovimiento.movimiento_id == movimiento_id
    ).delete()



    db.delete(movimiento)


    db.commit()


    return None