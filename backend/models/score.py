from sqlalchemy import Column, Integer, Date, ForeignKey, UniqueConstraint
from core.database import Base

class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    game_id = Column(Integer, ForeignKey("games.id"), nullable=False)
    date = Column(Date, nullable=False)
    raw_score = Column(Integer, nullable=False)
    # Number of bonus answers / Easter Eggs, not points (see services/scoring.py)
    bonus_points = Column(Integer, nullable=False, default=0)
    easter_eggs = Column(Integer, nullable=False, default=0, server_default="0")

    __table_args__ = (UniqueConstraint('user_id', 'game_id', 'date', name='uq_user_game_date'),)