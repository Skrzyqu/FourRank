from pydantic import BaseModel, Field, field_validator, ConfigDict
from datetime import date, datetime
from zoneinfo import ZoneInfo


class ScoreUpsertRequest(BaseModel):
    user_id: int
    game_slug: str
    raw_score: int = Field(..., ge=0)
    bonus_points: int = Field(default=0, ge=0)
    easter_eggs: int = Field(default=0, ge=0)
    date: date

    @field_validator("date")
    @classmethod
    def validate_date(cls, value: date):
        if value > datetime.now(ZoneInfo("Europe/Warsaw")).date():
            raise ValueError("Date cannot be in the future.")
        return value


class ScoreResponse(BaseModel):
    id: int
    user_id: int
    game_id: int
    raw_score: int
    bonus_points: int
    easter_eggs: int
    date: date

    model_config = ConfigDict(from_attributes=True)