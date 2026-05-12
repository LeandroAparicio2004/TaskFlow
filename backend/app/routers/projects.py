from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Project, ProjectMember, User
from app.schemas.schemas import ProjectCreate, ProjectResponse, JoinProjectRequest
from app.core.security import verify_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List
import random
import string
import uuid
import os
from PIL import Image
import io

router = APIRouter(prefix="/projects", tags=["Projects"])
security = HTTPBearer()

UPLOAD_DIR = "/app/uploads/projects"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    payload = verify_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido")
    user = db.query(User).filter(User.id == int(payload["sub"])).first()
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    return user

def generate_invite_code():
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))

@router.get("/", response_model=List[ProjectResponse])
def get_projects(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    memberships = db.query(ProjectMember).filter(ProjectMember.user_id == current_user.id).all()
    project_ids = [m.project_id for m in memberships]
    owned = db.query(Project).filter(Project.owner_id == current_user.id).all()
    member_projects = db.query(Project).filter(Project.id.in_(project_ids)).all()
    all_projects = {p.id: p for p in owned + member_projects}
    return list(all_projects.values())

@router.post("/", response_model=ProjectResponse)
def create_project(project: ProjectCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    code = generate_invite_code()
    while db.query(Project).filter(Project.invite_code == code).first():
        code = generate_invite_code()
    db_project = Project(name=project.name, description=project.description, owner_id=current_user.id, invite_code=code)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    member = ProjectMember(project_id=db_project.id, user_id=current_user.id)
    db.add(member)
    db.commit()
    return db_project

@router.post("/join", response_model=ProjectResponse)
def join_project(body: JoinProjectRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.invite_code == body.invite_code).first()
    if not project:
        raise HTTPException(status_code=404, detail="Código inválido")
    already = db.query(ProjectMember).filter(
        ProjectMember.project_id == project.id,
        ProjectMember.user_id == current_user.id
    ).first()
    if already:
        raise HTTPException(status_code=400, detail="Ya sos miembro de este proyecto")
    member = ProjectMember(project_id=project.id, user_id=current_user.id)
    db.add(member)
    db.commit()
    return project

@router.post("/{project_id}/image")
async def upload_project_image(
    project_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado o sin permisos")

    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Solo se permiten imágenes JPG, PNG o WEBP")

    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="La imagen no puede superar 5MB")

    img = Image.open(io.BytesIO(contents))
    img = img.convert("RGB")
    img.thumbnail((400, 400))

    filename = f"{uuid.uuid4()}.jpg"
    filepath = os.path.join(UPLOAD_DIR, filename)
    img.save(filepath, "JPEG", quality=85)

    if project.image:
        old_path = os.path.join(UPLOAD_DIR, project.image.split("/")[-1])
        if os.path.exists(old_path):
            os.remove(old_path)

    project.image = f"/uploads/projects/{filename}"
    db.commit()
    db.refresh(project)
    return {"image": project.image}

@router.get("/{project_id}/members")
def get_members(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    memberships = db.query(ProjectMember).filter(ProjectMember.project_id == project_id).all()
    members = []
    project = db.query(Project).filter(Project.id == project_id).first()
    for m in memberships:
        user = db.query(User).filter(User.id == m.user_id).first()
        members.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "avatar": user.avatar,
            "is_owner": user.id == project.owner_id
        })
    return members

@router.delete("/{project_id}")
def delete_project(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    db.delete(project)
    db.commit()
    return {"message": "Proyecto eliminado"}