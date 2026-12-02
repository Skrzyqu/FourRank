from models.game import Game
from models.user import User
from models.score import Score
from core.database import SessionLocal, Base, engine
import hashlib
import os
from dotenv import load_dotenv

load_dotenv()

def hash_pin(pin: str) -> str:
    pin = hashlib.sha256(pin.encode()).hexdigest()
    return pin

def seed_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try: 
        games = [
            Game(name="Krillion", slug="krillion"),
            Game(name="Wnisze", slug="wnisze"),
            Game(name="Perceptle", slug="perceptle"),
            Game(name="Chainle", slug="chainle")
        ]
        for game in games:
            existing_game = db.query(Game).filter_by(slug=game.slug).first()
            if not existing_game:
                db.add(game)
        users = [
            User(name="Michał", pin_hash=hash_pin(os.getenv("USER_PIN_1"))),
            User(name="Wojtek", pin_hash=hash_pin(os.getenv("USER_PIN_2"))),
            User(name="Bartek", pin_hash=hash_pin(os.getenv("USER_PIN_3"))),
            User(name="Igor", pin_hash=hash_pin(os.getenv("USER_PIN_4"))),
        ]
        for user in users:
            existing_user = db.query(User).filter_by(name=user.name).first()
            if not existing_user:
                db.add(user)
        db.commit()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()