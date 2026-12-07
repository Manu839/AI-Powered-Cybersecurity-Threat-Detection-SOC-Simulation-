
from contextlib import asynccontextmanager

from fastapi import FastAPI

from backend.app.database import (
    connect_to_mongodb,
    close_mongodb_connection
)

from backend.app.routes.events import router as events_router
from backend.app.routes.detection import router as detection_router
from backend.app.routes.simulation import router as simulation_router

from fastapi.middleware.cors import CORSMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):

    await connect_to_mongodb()

    yield

    await close_mongodb_connection()


app = FastAPI(
    title="AI-Powered Cybersecurity Threat Detection",
    description="SOC Simulation and Intelligent Threat Monitoring System",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(events_router)
app.include_router(detection_router)
app.include_router(simulation_router)


@app.get("/")
async def home():

    return {
        "message": "AI SOC Threat Detection API is running",
        "status": "online"
    }


@app.get("/api/health")
async def health():

    return {
        "status": "healthy",
        "service": "AI SOC Backend"
    }
