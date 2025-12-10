from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, websockets, endpoints
from app.db.base import Base
from app.db.session import engine

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AutoNavigator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(endpoints.router, prefix="/api", tags=["api"])
app.include_router(websockets.router, prefix="/ws", tags=["websockets"])

@app.get("/")
def read_root():
    return {"message": "Welcome to AutoNavigator API"}
