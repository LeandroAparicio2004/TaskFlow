from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import Base, engine
from app.routers import auth, projects, tasks, chat, users
import time
import sqlalchemy
import os

def wait_for_db():
    retries = 10
    while retries > 0:
        try:
            with engine.connect():
                print("Base de datos lista!")
                break
        except sqlalchemy.exc.OperationalError:
            print("Esperando base de datos...")
            retries -= 1
            time.sleep(3)

wait_for_db()
Base.metadata.create_all(bind=engine)

os.makedirs("/app/uploads/avatars", exist_ok=True)

app = FastAPI(
    title="TaskFlow API",
    description="API para gestión de proyectos y tareas",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(tasks.router)
app.include_router(chat.router)
app.include_router(users.router)

@app.get("/")
def root():
    return {"message": "TaskFlow API corriendo correctamente"}