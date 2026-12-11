"""Points awarded per bonus answer. Scores store counts; points are derived here."""

# Games not listed here have no bonus points.
BONUS_VALUES: dict[str, float] = {
    "krillion": 3,
    "wnisze": 3,
    "chainle": 0.5,
}

# Only the games listed here have Easter Eggs.
EASTER_EGG_VALUES: dict[str, float] = {
    "wnisze": 1,
}


def has_bonus(slug: str) -> bool:
    return slug in BONUS_VALUES


def has_easter_eggs(slug: str) -> bool:
    return slug in EASTER_EGG_VALUES


def bonus_value(slug: str, bonus_count: int, easter_egg_count: int) -> float:
    return (
        bonus_count * BONUS_VALUES.get(slug, 0)
        + easter_egg_count * EASTER_EGG_VALUES.get(slug, 0)
    )
