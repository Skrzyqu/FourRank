from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.database import engine, Base
from models import user, game, score
from routers import scores, auth, leaderboard

Base.metadata.create_all(bind=engine)
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # W fazie dev pozwala na dostęp z dowolnego źródła
    allow_methods=["*"],  # Pozwala na wszystkie metody HTTP
    allow_headers=["*"],  # Pozwala na wszystkie nagłówki w zapytaniu
)

app.include_router(scores.router)
app.include_router(auth.router)
app.include_router(leaderboard.router)