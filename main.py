from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from database import Base, engine
from routers.notes import router as notes_router
from routers.auth import router as auth_router


Base.metadata.create_all(bind=engine)


app = FastAPI()


# Frontend
app.mount(
    "/app",
    StaticFiles(directory="frontend", html=True),
    name="frontend"
)


@app.get("/")
def home():
    return {
        "message": "Notes API is running"
    }


app.include_router(notes_router)

app.include_router(auth_router)