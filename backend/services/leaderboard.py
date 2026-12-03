from datetime import date, timedelta, datetime
from zoneinfo import ZoneInfo
from sqlalchemy.orm import Session
from schemas.leaderboard import LeaderboardResponse, PlayerStanding
from models.game import Game
from models.score import Score
from models.user import User
from collections import defaultdict

def get_week_bounds(week_offset: int = 0, today: date | None = None) -> tuple[date, date]:
    if today is None:
        today = datetime.now(ZoneInfo("Europe/Warsaw")).date()
    monday = today - timedelta(days=today.weekday()) + timedelta(weeks=week_offset)
    sunday = monday + timedelta(days=6)
    return (monday, sunday)

def calculate_leaderboard(db: Session, date_from: date | None = None, date_to: date | None = None) -> LeaderboardResponse:
    users = db.query(User).all()
    games = db.query(Game).all()
    query = db.query(Score)
    if date_from is not None:
        query = query.filter(Score.date >= date_from)
    if date_to is not None:
        query = query.filter(Score.date <= date_to)
    scores = query.all()

    game_slug_by_id = {g.id: g.slug for g in games}

    stats_by_user = {
        u.id: PlayerStanding(
            user_id=u.id,
            user_name=u.name,
            total_points=0,
            games_played=0,
            per_game_points={g.slug: 0 for g in games},
            per_game_bonus_points={g.slug: 0 for g in games},
            per_game_raw_scores={g.slug: None for g in games},
        )
        for u in users
    }

    grouped_scores = defaultdict(list)
    for score in scores:
        slug = game_slug_by_id[score.game_id]
        stats_by_user[score.user_id].per_game_raw_scores[slug] = score.raw_score

        if score.raw_score <= 0 and score.bonus_points <= 0:
            continue

        if score.bonus_points > 0:
            stats_by_user[score.user_id].total_points += score.bonus_points
            stats_by_user[score.user_id].per_game_bonus_points[slug] += score.bonus_points

        if score.raw_score > 0:
            grouped_scores[(score.date, score.game_id)].append(score)
            stats_by_user[score.user_id].games_played += 1

    for (day, game_id), day_scores in grouped_scores.items():
        day_scores.sort(key=lambda s: s.raw_score, reverse=True)
        slug = game_slug_by_id[game_id]
        current_rank_idx = 0
        prev_score = None

        for rank, score in enumerate(day_scores):
            if prev_score is not None and score.raw_score < prev_score:
                current_rank_idx = rank
            points = max(0, 3 - current_rank_idx)
            stats_by_user[score.user_id].total_points += points
            stats_by_user[score.user_id].per_game_points[slug] += points
            prev_score = score.raw_score

    sorted_standings = sorted(stats_by_user.values(), key=lambda s: (-s.total_points, -s.games_played, s.user_name))
    return LeaderboardResponse(date_from=date_from, date_to=date_to, standings=sorted_standings)