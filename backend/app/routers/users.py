from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User
from app.core.security import verify_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import os
import uuid
from PIL import Image
import io

router = APIRouter(prefix="/users", tags=["Users"])
security = HTTPBearer()

UPLOAD_DIR = "/app/uploads/avatars"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido")
    user = db.query(User).filter(User.id == int(payload["sub"])).first()
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    return user

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "avatar": current_user.avatar,
        "created_at": current_user.created_at
    }

@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Solo se permiten imágenes JPG, PNG o WEBP")

    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="La imagen no puede superar 5MB")

    img = Image.open(io.BytesIO(contents))
    img = img.convert("RGB")
    img.thumbnail((200, 200))

    filename = f"{uuid.uuid4()}.jpg"
    filepath = os.path.join(UPLOAD_DIR, filename)
    img.save(filepath, "JPEG", quality=85)

    if current_user.avatar:
        old_path = os.path.join(UPLOAD_DIR, current_user.avatar.split("/")[-1])
        if os.path.exists(old_path):
            os.remove(old_path)

    current_user.avatar = f"/uploads/avatars/{filename}"
    db.commit()
    db.refresh(current_user)

    return {"avatar": current_user.avatar}