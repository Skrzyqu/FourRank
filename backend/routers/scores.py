from fastapi import APIRouter, Response, Header, Depends, HTTPException, status
from core.database import get_db
from schemas.score import ScoreResponse, ScoreUpsertRequest
from models.user import User
from core.security import hash_pin
from models.game import Game
from models.score import Score
from services.scoring import has_bonus, has_easter_eggs
from sqlalchemy.orm import Session

router = APIRouter(prefix="/scores", tags=["scores"])

@router.post("", response_model=ScoreResponse)
def upsert_score(payload: ScoreUpsertRequest, response: Response, x_pin: str = Header(..., alias="X-Pin"), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    hashed_pin = hash_pin(x_pin)
    if user.pin_hash != hashed_pin:
        raise HTTPException(status_code=401, detail="Invalid PIN.")
    game = db.query(Game).filter(Game.slug == payload.game_slug).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found.")
    if payload.bonus_points > 0 and not has_bonus(game.slug):
        raise HTTPException(status_code=422, detail="This game has no bonus points.")
    if payload.easter_eggs > 0 and not has_easter_eggs(game.slug):
        raise HTTPException(status_code=422, detail="This game has no Easter Eggs.")
    existing_score = db.query(Score).filter(Score.user_id == payload.user_id, Score.game_id == game.id, Score.date == payload.date).first()
    if existing_score:
        existing_score.raw_score = payload.raw_score
        existing_score.bonus_points = payload.bonus_points
        existing_score.easter_eggs = payload.easter_eggs
        db.commit()
        db.refresh(existing_score)
        return existing_score
    new_score = Score(
        user_id=payload.user_id,
        game_id=game.id,
        raw_score=payload.raw_score,
        bonus_points=payload.bonus_points,
        easter_eggs=payload.easter_eggs,
        date=payload.date
    )
    db.add(new_score)
    db.commit()
    db.refresh(new_score)
    response.status_code = status.HTTP_201_CREATED
    return new_score