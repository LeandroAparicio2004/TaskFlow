from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Message, User, ProjectMember
from app.core.security import verify_token
from typing import List
import json

router = APIRouter(prefix="/chat", tags=["Chat"])

class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[int, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, project_id: int):
        await websocket.accept()
        if project_id not in self.active_connections:
            self.active_connections[project_id] = []
        self.active_connections[project_id].append(websocket)

    def disconnect(self, websocket: WebSocket, project_id: int):
        if project_id in self.active_connections:
            self.active_connections[project_id].remove(websocket)

    async def broadcast(self, message: dict, project_id: int):
        if project_id in self.active_connections:
            for connection in self.active_connections[project_id]:
                await connection.send_text(json.dumps(message))

manager = ConnectionManager()

@router.get("/{project_id}/messages")
def get_messages(project_id: int, db: Session = Depends(get_db)):
    messages = db.query(Message).filter(Message.project_id == project_id).order_by(Message.created_at).all()
    return [
        {
            "id": m.id,
            "content": m.content,
            "user_id": m.user_id,
            "user_name": db.query(User).filter(User.id == m.user_id).first().name,
            "avatar": db.query(User).filter(User.id == m.user_id).first().avatar,
            "created_at": m.created_at.isoformat()
        }
        for m in messages
    ]

@router.websocket("/{project_id}/ws/{token}")
async def websocket_endpoint(websocket: WebSocket, project_id: int, token: str, db: Session = Depends(get_db)):
    payload = verify_token(token)
    if not payload:
        await websocket.close(code=1008)
        return

    user = db.query(User).filter(User.id == int(payload["sub"])).first()
    if not user:
        await websocket.close(code=1008)
        return

    await manager.connect(websocket, project_id)
    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            db_message = Message(
                content=message_data["content"],
                user_id=user.id,
                project_id=project_id
            )
            db.add(db_message)
            db.commit()
            db.refresh(db_message)

            fresh_user = db.query(User).filter(User.id == user.id).first()

            await manager.broadcast({
                "id": db_message.id,
                "content": db_message.content,
                "user_id": user.id,
                "user_name": user.name,
                "avatar": fresh_user.avatar,
                "created_at": db_message.created_at.isoformat()
            }, project_id)
    except WebSocketDisconnect:
        manager.disconnect(websocket, project_id)