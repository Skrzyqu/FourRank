from fastapi import APIRouter, HTTPException, Depends
from schemas.auth import PinVerifyRequest, UserOut
from core.security import hash_pin
from models.user import User
from core.database import get_db
from sqlalchemy.orm import Session


router = APIRouter(prefix="/auth", tags=["auth"])
@router.post("/verify", response_model=UserOut)
def verify_pin(payload: PinVerifyRequest, db: Session = Depends(get_db)):
    hashed_pin = hash_pin(payload.pin)
    user = db.query(User).filter(User.pin_hash == hashed_pin).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid pin")
    return user