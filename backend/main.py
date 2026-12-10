import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.database import engine, Base
from core.migrations import run_migrations
from models import user, game, score
from routers import scores, auth, leaderboard
from seed import seed_data

Base.metadata.create_all(bind=engine)
run_migrations(engine)

if os.getenv("USER_PIN_1"):
    seed_data()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scores.router)
app.include_router(auth.router)
app.include_router(leaderboard.router)