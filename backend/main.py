from fastapi import FastAPI
from core.database import engine, Base
from models import user, game, score
from routers import scores, auth, leaderboard

Base.metadata.create_all(bind=engine)
app = FastAPI()
app.include_router(scores.router)
app.include_router(auth.router)
app.include_router(leaderboard.router)