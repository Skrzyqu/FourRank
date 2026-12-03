from fastapi import APIRouter, Depends, HTTPException, Query
from schemas.leaderboard import LeaderboardResponse
from sqlalchemy.orm import Session
from core.database import get_db
from services.leaderboard import calculate_leaderboard, get_week_bounds
from typing import Literal


router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])
@router.get("", response_model=LeaderboardResponse)
def get_leaderboard(
    period: Literal["week", "all_time"] = "week",
    week_offset: int = Query(0, le=0),
    db: Session = Depends(get_db)
):
    if period == "all_time":
        if week_offset != 0:
            raise HTTPException(status_code=422, detail="week_offset cannot be used with period='all_time'")
        return calculate_leaderboard(db=db, date_from=None, date_to=None)
    else:
        date_from, date_to = get_week_bounds(week_offset=week_offset)
        return calculate_leaderboard(db=db,date_from=date_from,date_to=date_to)
