from fastapi import FastAPI
from core.database import engine, Base
from models import user, game, score

Base.metadata.create_all(bind=engine)
app = FastAPI()