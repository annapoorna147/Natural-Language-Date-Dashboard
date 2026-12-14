from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime

from app.api.date import router as date_router
from app.api.events import router as events_router
from app.core.database import Base, engine
from app.models.event import Event

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Natural Language Date Dashboard",
    description="An intelligent date interpretation and scheduling API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(date_router)
app.include_router(events_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Natural Language Date Dashboard!",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Natural Language Date Dashboard Backend",
        "timestamp": datetime.now().isoformat()
    }
