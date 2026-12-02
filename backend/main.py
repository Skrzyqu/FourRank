from fastapi import FastAPI
from core.database import engine, Base
from models import user, game, score
from routers import scores

Base.metadata.create_all(bind=engine)
app = FastAPI()
app.include_router(scores.router)