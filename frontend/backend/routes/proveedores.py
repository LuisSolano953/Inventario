from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.schemas import ProveedorCreate, ProveedorUpdate
from models.proveedor import Proveedor


router = APIRouter(
    prefix="/proveedores",
    tags=["Proveedores"]
)


# ==========================
# LISTAR PROVEEDORES
# ==========================

@router.get("/")
def listar_proveedores(
    search: str = "",
    db: Session = Depends(get_db)
):

    query = db.query(Proveedor)


    if search:
        query = query.filter(
            Proveedor.nombre.ilike(f"%{search}%")
        )


    proveedores = query.order_by(
        Proveedor.nombre.asc()
    ).all()


    return proveedores



# ==========================
# OBTENER PROVEEDOR
# ==========================

@router.get("/{proveedor_id}")
def obtener_proveedor(
    proveedor_id: str,
    db: Session = Depends(get_db)
):

    proveedor = (
        db.query(Proveedor)
        .filter(
            Proveedor.id == proveedor_id
        )
        .first()
    )


    if not proveedor:
        raise HTTPException(
            status_code=404,
            detail="Proveedor no encontrado"
        )


    return proveedor



# ==========================
# CREAR PROVEEDOR
# ==========================

@router.post("/", status_code=201)
def crear_proveedor(
    body: ProveedorCreate,
    db: Session = Depends(get_db)
):

    proveedor = Proveedor(
        nombre=body.nombre,
        contacto=body.contacto,
        telefono=body.telefono,
        email=body.email,
        direccion=body.direccion
    )


    db.add(proveedor)
    db.commit()
    db.refresh(proveedor)


    return proveedor



# ==========================
# ACTUALIZAR PROVEEDOR
# ==========================

@router.put("/{proveedor_id}")
def actualizar_proveedor(
    proveedor_id: str,
    body: ProveedorUpdate,
    db: Session = Depends(get_db)
):

    proveedor = (
        db.query(Proveedor)
        .filter(
            Proveedor.id == proveedor_id
        )
        .first()
    )


    if not proveedor:
        raise HTTPException(
            status_code=404,
            detail="Proveedor no encontrado"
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
            proveedor,
            campo,
            valor
        )


    db.commit()
    db.refresh(proveedor)


    return proveedor



# ==========================
# ELIMINAR PROVEEDOR
# ==========================

@router.delete("/{proveedor_id}", status_code=204)
def eliminar_proveedor(
    proveedor_id: str,
    db: Session = Depends(get_db)
):

    proveedor = (
        db.query(Proveedor)
        .filter(
            Proveedor.id == proveedor_id
        )
        .first()
    )


    if not proveedor:
        raise HTTPException(
            status_code=404,
            detail="Proveedor no encontrado"
        )


    db.delete(proveedor)
    db.commit()


    return None