from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine, SessionLocal
from app.services.seed_service import seed_demo_data
from app.routers import auth, chat, assessment, roadmap, placement, opportunities, dashboard


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="CareerGuide AI API",
    description="Intelligent AI Career Guidance, Assessment, Roadmap & Placement Preparation Platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(assessment.router)
app.include_router(roadmap.router)
app.include_router(placement.router)
app.include_router(opportunities.router)
app.include_router(dashboard.router)


@app.get("/api/health")
def health_check():
    gemini_ready = bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your_gemini_api_key_here")
    return {
        "status": "healthy",
        "service": "CareerGuide AI",
        "gemini_configured": gemini_ready,
    }
