from datetime import date
from pydantic import BaseModel

class PlayerStanding(BaseModel):
    user_id: int
    user_name: str
    total_points: float
    games_played: int
    per_game_points: dict[str, int]
    per_game_bonus_points: dict[str, float]
    per_game_raw_scores: dict[str, int | None]

class LeaderboardResponse(BaseModel):
    date_from: date | None = None
    date_to: date | None = None
    standings: list[PlayerStanding]