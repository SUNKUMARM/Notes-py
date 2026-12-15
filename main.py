from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import Base, engine
from routers.notes import router as notes_router
from routers.auth import router as auth_router


Base.metadata.create_all(bind=engine)


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Notes API is running"
    }


app.include_router(notes_router)
app.include_router(auth_router)


frontend_dist = Path(__file__).parent / "frontend" / "dist" / "frontend" / "browser"
if frontend_dist.exists():
    app.mount(
        "/app",
        StaticFiles(directory=str(frontend_dist), html=True),
        name="frontend",
    )
