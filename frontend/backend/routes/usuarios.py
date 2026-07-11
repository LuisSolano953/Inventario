from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.schemas import UsuarioCreate, UsuarioUpdate, UsuarioLogin
from models.usuario import Usuario


router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"]
)



# ==========================
# LISTAR USUARIOS
# ==========================

@router.get("/")
def listar_usuarios(
    search: str = "",
    db: Session = Depends(get_db)
):

    query = db.query(Usuario)


    if search:
        query = query.filter(
            (Usuario.nombre.ilike(f"%{search}%")) |
            (Usuario.username.ilike(f"%{search}%"))
        )


    usuarios = query.order_by(
        Usuario.nombre.asc()
    ).all()


    return [
        {
            "id": usuario.id,
            "nombre": usuario.nombre,
            "username": usuario.username,
            "activo": usuario.activo,
            "created_at": usuario.created_at
        }
        for usuario in usuarios
    ]



# ==========================
# OBTENER USUARIO
# ==========================

@router.get("/{usuario_id}")
def obtener_usuario(
    usuario_id: str,
    db: Session = Depends(get_db)
):

    usuario = (
        db.query(Usuario)
        .filter(
            Usuario.id == usuario_id
        )
        .first()
    )


    if not usuario:
        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )


    return {
        "id": usuario.id,
        "nombre": usuario.nombre,
        "username": usuario.username,
        "activo": usuario.activo,
        "created_at": usuario.created_at
    }



# ==========================
# LOGIN
# ==========================

@router.post("/login")
def login(
    body: UsuarioLogin,
    db: Session = Depends(get_db)
):

    usuario = (
        db.query(Usuario)
        .filter(
            Usuario.username == body.username,
            Usuario.password == body.password,
            Usuario.activo == True
        )
        .first()
    )


    if not usuario:
        raise HTTPException(
            status_code=401,
            detail="Usuario o contraseña incorrectos"
        )


    return {
        "id": usuario.id,
        "nombre": usuario.nombre,
        "username": usuario.username,
        "activo": usuario.activo
    }



# ==========================
# CREAR USUARIO
# ==========================

@router.post("/", status_code=201)
def crear_usuario(
    body: UsuarioCreate,
    db: Session = Depends(get_db)
):

    existe = (
        db.query(Usuario)
        .filter(
            Usuario.username == body.username
        )
        .first()
    )


    if existe:
        raise HTTPException(
            status_code=400,
            detail="El usuario ya existe"
        )


    usuario = Usuario(
        nombre=body.nombre,
        username=body.username,
        password=body.password,
        activo=body.activo
    )


    db.add(usuario)
    db.commit()
    db.refresh(usuario)


    return {
        "id": usuario.id,
        "nombre": usuario.nombre,
        "username": usuario.username,
        "activo": usuario.activo
    }



# ==========================
# ACTUALIZAR USUARIO
# ==========================

@router.put("/{usuario_id}")
def actualizar_usuario(
    usuario_id: str,
    body: UsuarioUpdate,
    db: Session = Depends(get_db)
):

    usuario = (
        db.query(Usuario)
        .filter(
            Usuario.id == usuario_id
        )
        .first()
    )


    if not usuario:
        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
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
            usuario,
            campo,
            valor
        )


    db.commit()
    db.refresh(usuario)


    return {
        "id": usuario.id,
        "nombre": usuario.nombre,
        "username": usuario.username,
        "activo": usuario.activo
    }



# ==========================
# CAMBIAR ESTADO ACTIVO
# ==========================

@router.patch("/{usuario_id}/toggle-activo")
def toggle_activo(
    usuario_id: str,
    db: Session = Depends(get_db)
):

    usuario = (
        db.query(Usuario)
        .filter(
            Usuario.id == usuario_id
        )
        .first()
    )


    if not usuario:
        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )


    usuario.activo = not usuario.activo


    db.commit()
    db.refresh(usuario)


    return {
        "activo": usuario.activo
    }



# ==========================
# ELIMINAR USUARIO
# ==========================

@router.delete("/{usuario_id}", status_code=204)
def eliminar_usuario(
    usuario_id: str,
    db: Session = Depends(get_db)
):

    usuario = (
        db.query(Usuario)
        .filter(
            Usuario.id == usuario_id
        )
        .first()
    )


    if not usuario:
        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )


    db.delete(usuario)
    db.commit()


    return None